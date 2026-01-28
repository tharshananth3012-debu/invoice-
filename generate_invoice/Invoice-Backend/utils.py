from datetime import datetime, timedelta
# import re
# Load the entire Excel file

def get_financial_year(date_str=None):
    """
    Returns the financial year for a given date string in 'dd/mm/yyyy' format.
    If no input is provided, defaults to today's date.

    Financial year is assumed to start on April 1 and end on March 31.
    """
    if date_str is None:
        input_date = datetime.today()
    else:
        try:
            input_date = datetime.strptime(date_str, "%d/%m/%Y")
        except ValueError:
            raise ValueError("Date must be in 'dd/mm/yyyy' format")
    
    year = input_date.year
    if input_date.month < 4:
        start_year = year - 1
    else:
        start_year = year
    
    end_year_short = str(start_year + 1)[-2:]
    return f"{start_year}-{end_year_short}"

def generate_invoice_number(HospitalCode,dateOfUpload):
    invoice_number = f"{HospitalCode}_{get_financial_year(dateOfUpload)}_abc_def"
    return invoice_number

def format_date(date_str):
    date_obj = datetime.strptime(date_str, "%Y%m%d")
    formatted_date = date_obj.strftime("%d/%m/%Y")
    return formatted_date

def add_30_days(date_str: str) -> str:
    """
    Adds 30 days to a date string in "dd/mm/yyyy" format.
    
    Parameters:
        date_str (str): A date string in "dd/mm/yyyy" format.
        
    Returns:
        str: New date string in "dd/mm/yyyy" format after adding 30 days.
    """
    # Convert the input string to a datetime object
    date_obj = datetime.strptime(date_str, "%d/%m/%Y")
    
    # Add 30 days
    new_date = date_obj + timedelta(days=30)
    
    # Return the new date in the same format
    return new_date.strftime("%d/%m/%Y")

# def is_valid_pan(pan):
#     """
#     Validates Indian PAN number format: AAAAA9999A
#     """
#     pattern = r'^[A-Z]{5}[0-9]{4}[A-Z]$'
#     return bool(re.match(pattern, pan))

# def is_valid_indian_phone(number):
#     """
#     Validates Indian mobile phone number:
#     - Starts with 6-9
#     - Has 10 digits
#     - Can have optional country code (+91 or 91) and optional separators
#     """
#     # Remove spaces, hyphens, and leading zeros
#     cleaned = re.sub(r'[\s\-]', '', number)
#     cleaned = re.sub(r'^(\+91|91|0)', '', cleaned)

#     pattern = r'^[6-9][0-9]{9}$'
#     return bool(re.match(pattern, cleaned))

# def is_valid_gstin(gstin):
#     """
#     Validates Indian GSTIN number:
#     - 15 characters
#     - Follows the pattern: 2 digits (state) + 10-char PAN + 1 digit + 1 letter + 1 alphanumeric checksum
#     """
#     pattern = r'^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z][Z][0-9A-Z]$'
#     return bool(re.match(pattern, gstin))