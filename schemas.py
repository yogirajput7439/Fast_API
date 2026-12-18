from pydantic import BaseModel, EmailStr, Field, ConfigDict
from typing import Literal
from typing import Optional

class UserCreate(BaseModel):

    name: str = Field(min_length = 1, max_length = 100)

    email : EmailStr

    password : str = Field(min_length = 8, max_length = 128)

    
class UserLogin(BaseModel):
    email : EmailStr
    password : str = Field(min_length= 8, max_length = 128)



from datetime import datetime


class JobCreate(BaseModel):
    title: str = Field(min_length=2, max_length=150)
    company: str = Field(min_length=2, max_length=150)
    description: str = Field(min_length=10)
    location: str = Field(min_length=2, max_length=150)
    salary: Optional[int] = Field(default=None, gt=0)
    job_type: str = Field(min_length=2, max_length=50)


class JobResponse(JobCreate):
    id: int
    is_active: bool
    created_at: datetime
    created_by: int

    model_config = ConfigDict(from_attributes=True)

class JobUpdate(BaseModel):
    title: str = Field(min_length=2, max_length=150)
    company: str = Field(min_length=2, max_length=150)
    description: str = Field(min_length=10)
    location: str = Field(min_length=2, max_length=150)
    salary: Optional[int] = Field(default=None, gt=0)
    job_type: str = Field(min_length=2, max_length=50)
    is_active: bool = True


class JobApplicationCreate(BaseModel):
    job_id: int = Field(gt=0)


class JobApplicationResponse(BaseModel):
    id: int
    user_id: int
    job_id: int
    status: str
    applied_at: datetime

    model_config = ConfigDict(from_attributes=True)


class MyApplicationResponse(BaseModel):
    id : int
    job_id :int
    status : str
    applied_at :datetime

    job_title :str
    company : str
    location : str
    salary: Optional[int]

    model_config = ConfigDict(from_attributes = True)

class ApplicantResponse(BaseModel):
    application_id: int
    user_id: int
    name: str
    email: EmailStr
    job_id: int
    status: str
    applied_at: datetime

class ApplicationStatusUpdate(BaseModel):
    status: Literal[
        "pending",
        "reviewed",
        "shortlisted",
        "rejected",
        "accepted"
    ]