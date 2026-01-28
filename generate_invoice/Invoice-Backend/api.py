from fastapi import FastAPI, HTTPException
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv
import os
from datetime import datetime
from fastapi.middleware.cors import CORSMiddleware
from pymongo.errors import PyMongoError, ServerSelectionTimeoutError
from utils import *
from models import *
import logging
from fastapi.staticfiles import StaticFiles
# page - 1761 – 1780 of 1798


load_dotenv()
app = FastAPI()


# Allow frontend origin
origins = [
    "http://localhost:3000",  # React dev server
    # Add others if needed (e.g., deployed frontend URLs)
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,            # Allows requests from React
    allow_credentials=True,
    allow_methods=["*"],              # Allow all HTTP methods (GET, POST, etc.)
    allow_headers=["*"],              # Allow all headers
)

Mongo_url = os.getenv("Mongo_url")
client = AsyncIOMotorClient(Mongo_url)
db = client.orchTest
collection = db.executionInfo

def get_value_from_key(document, key):
    for k, v in document.items():
        if k.lower() == key.lower():
            return v
    return None

app.mount("/", StaticFiles(directory="frontend_build", html=True), name="frontend")

@app.get("/app")
def hello():
    return {"message": "Health ok!"}


@app.get("/api/invoice/record/{_id}")
async def get_invoice_records_by_patientID(_id: str):
    userID, executionInfo = _id.split("-")
    patientID, executionID = executionInfo.split("_")
    cursor = collection.find({"patientID": patientID})

    results = []
    async for document in cursor:
        acquisitionInfo = get_value_from_key(document,"acquisitionInfo")
        timespan = get_value_from_key(document,"timespan")
        acqDate = None
        resultDate = None
        if(acquisitionInfo):
            t1w = get_value_from_key(acquisitionInfo,"T1W")
            acqDate = format_date(get_value_from_key(t1w,"acqDate"))
        if(timespan):
            postInference = get_value_from_key(timespan,"post_inference")
            if(postInference):
                functional_connectomes = get_value_from_key(postInference,"functional_connectomes")
                tractography = get_value_from_key(postInference,"tractography")
                if functional_connectomes is not None and tractography is not None:
                    functional_connectomes_end = get_value_from_key(functional_connectomes,"end")
                    tractography_end = get_value_from_key(tractography,"end")
                    functional_connectomes_dt = datetime.strptime(functional_connectomes_end, "%d/%m/%Y, %I:%M:%S %p").strftime("%d/%m/%Y")
                    tractography_dt = datetime.strptime(tractography_end, "%d/%m/%Y, %I:%M:%S %p").strftime("%d/%m/%Y")
                    resultDate = max(functional_connectomes_dt, tractography_dt)
                elif functional_connectomes is not None:
                    resultDate = datetime.strptime(get_value_from_key(functional_connectomes,"end"), "%d/%m/%Y, %I:%M:%S %p").strftime("%d/%m/%Y")
                elif tractography is not None:
                    resultDate = datetime.strptime(get_value_from_key(tractography,"end"), "%d/%m/%Y, %I:%M:%S %p").strftime("%d/%m/%Y")
                else:
                    pass
        document_dict = { get_value_from_key(document,"_id") :{
            "institutionName" : get_value_from_key(document,"institutionName"),
            "hospitalPatientID" : get_value_from_key(document,"hospitalPatientID"),
            "dateOfUpload" : get_value_from_key(document,"dateOfUpload"),
            "acqDate" :acqDate,
            "ResultDate" :resultDate,
            "packageName" : get_value_from_key(document,"packageName"),
            "hospital" : get_value_from_key(document,"hospital"),
            "financialYear" : get_financial_year(get_value_from_key(document,"dateOfUpload")),
            "dueDate" : add_30_days(get_value_from_key(document,"dateOfUpload"))
            }
        }
        results.append(document_dict)

    return results

# 7047-R3YR1XTB_001

@app.post("/api/invoice/record")
async def create_invoice_record(request: UpdateReportRequest):
    result = await collection.update_one(
        {"_id": request.id},
        {"$set": {"reportGenerated": request.reportGenerated}}
    )

    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Document not found")

    return {"message": "Document updated successfully"}


@app.post("/api/add/invoicingTenant")
async def add_invoicing_tenant(request: TenantInfo):
    try:
        await client.admin.command("ping")

        invoice_db = client['Invoice']
        invoice_collection = invoice_db['invoicingRecords']

        existing_tenant = await invoice_collection.find_one({"TenantID": request.TenantID})
        if existing_tenant:
            raise HTTPException(
                status_code=400,
                detail=f"Tenant with ID '{request.TenantID}' already exists."
            )

        result = await invoice_collection.insert_one(request.model_dump())

        return {
            "message": "Invoicing tenant added successfully",
            "inserted_id": str(result.inserted_id)
        }

    except HTTPException:
        # Let FastAPI handle HTTPExceptions naturally
        raise

    except ServerSelectionTimeoutError as e:
        logging.error(f"MongoDB connection failed: {e}")
        raise HTTPException(status_code=500, detail="Could not connect to the database.")

    except PyMongoError as e:
        logging.error(f"MongoDB operation failed: {e}")
        raise HTTPException(status_code=500, detail="Failed to add invoicing tenant due to a database error.")

    except Exception as e:
        logging.exception(f"Unexpected error occurred: {e}")
        raise HTTPException(status_code=500, detail="An unexpected error occurred while processing the request.")


@app.post("/api/add/tenantOfferingPrice")
async def add_tenant_offering_price(request: TenantOfferingPrice):
    try:
        await client.admin.command("ping")

        db = client['Invoice']
        collection = db['tenantOfferingPrices']  # Assuming this collection

        # Check if entry with same TenantID and PackageCode exists
        existing_entry = await collection.find_one({
            "TenantID": request.TenantID,
            "PackageCode": request.PackageCode
        })
        if existing_entry:
            raise HTTPException(
                status_code=400,
                detail=f"Entry with TenantID '{request.TenantID}' and PackageCode '{request.PackageCode}' already exists."
            )

        result = await collection.insert_one(request.model_dump())

        return {
            "message": "Tenant offering price added successfully",
            "inserted_id": str(result.inserted_id)
        }

    except HTTPException:
        raise

    except ServerSelectionTimeoutError as e:
        logging.error(f"MongoDB connection failed: {e}")
        raise HTTPException(status_code=500, detail="Could not connect to the database.")

    except PyMongoError as e:
        logging.error(f"MongoDB operation failed: {e}")
        raise HTTPException(status_code=500, detail="Failed to add tenant offering price due to a database error.")

    except Exception as e:
        logging.exception(f"Unexpected error occurred: {e}")
        raise HTTPException(status_code=500, detail="An unexpected error occurred while processing the request.")
    

