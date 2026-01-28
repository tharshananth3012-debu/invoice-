from pydantic import BaseModel, Field, field_validator
from typing import Optional
import re

class UpdateReportRequest(BaseModel):
    id: str
    reportGenerated: bool

class TenantInfo(BaseModel):
    TenantID: str
    HospitalName: str
    HospitalCode: str
    POC : str
    Address: str
    GST_UIN: str
    PAN_IT_NO: str
    InvoiceNumber: Optional[int] = Field(default=1)

    @field_validator("POC")
    @classmethod
    def validate_phone(cls, v):
        cleaned = re.sub(r'[\s\-]', '', v)
        cleaned = re.sub(r'^(\+91|91|0)', '', cleaned)
        if not re.fullmatch(r'[6-9]\d{9}', cleaned):
            raise ValueError("Invalid Indian phone number format")
        return v

    @field_validator("PAN_IT_NO")
    @classmethod
    def validate_pan(cls, v):
        if not re.fullmatch(r'[A-Z]{5}[0-9]{4}[A-Z]', v):
            raise ValueError("Invalid PAN number format")
        return v

    @field_validator("GST_UIN")
    @classmethod
    def validate_gstin(cls, v):
        if not re.fullmatch(r'[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]', v):
            raise ValueError("Invalid GSTIN format")
        return v

class TenantOfferingPrice(BaseModel):
    TenantID: str
    PackageCode: int
    FinalPrice: float
    CGST: float = Field(default=9)
    SGST: float = Field(default=9)
