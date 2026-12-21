from fastapi import FastAPI, Depends, HTTPException, status, Query
from typing import Optional
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from database import Base, engine, get_db
import models, schemas
from security import hash_password, verify_password, create_access_token
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import func

app = FastAPI(title="JobSeeker API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://fast-api-eta-eight.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Base.metadata.create_all(bind=engine)


@app.get("/")
def home():
    return {"message": "JobSeeker API Running"}


@app.post("/register", status_code=status.HTTP_201_CREATED)
def register_user(
    user: schemas.UserCreate,
    db: Session = Depends(get_db)
):
    existing_user = db.query(models.User).filter(
        models.User.email == user.email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email already registered"
        )

    hashed_password = hash_password(user.password)

    new_user = models.User(
        name=user.name,
        email=user.email,
        password=hashed_password,
        role="job_seeker"
    )

    try:
        db.add(new_user)
        db.commit()
        db.refresh(new_user)

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email already registered"
        )

    return {
        "message": "User registered successfully",
        "user_id": new_user.id,
        "name": new_user.name,
        "email": new_user.email,
        "role": new_user.role
    }

from models import User
from dependencies import get_current_user

# @app.get("/user/{user_id}")
# def get_user(user_id : int, db : Session = Depends(get_db)):

#     user = db.query(User).filter(User.id == user_id).first()

#     if user is None:
#         raise HTTPException(
#             status_code = 404,
#             detail = "User Not Found"
#         )

#     return user

@app.post("/login")
def login_user(
    user : schemas.UserLogin,
    db : Session = Depends(get_db)
):
    # find user by email
    existing_user = db.query(models.User).filter(
        models.User.email == user.email
    ).first()

    if not existing_user or not verify_password(
        user.password,
        existing_user.password
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid Email Or Password"
        )

    # Generate JWT tokens
    access_token = create_access_token(
        data = {
            "sub" : str(existing_user.id)
        }
    )

    return {
        "message" : "Login Successeful",
        "Token" : access_token,
        "user_id": existing_user.id,
        "name" : existing_user.name,
        "email" : existing_user.email,
        "role" : existing_user.role
    }

# 0ec842c65b250fee35cd50a8b0fe7a144fca6ececd62a982552bd594045cfd05

@app.get("/user/me")
def get_my_profile(
    current_user: User = Depends(get_current_user)
):
    return {
        "user_id": current_user.id,
        "name": current_user.name,
        "email": current_user.email,
        "role": current_user.role
    }

from dependencies import get_admin_user


@app.get("/admin/dashboard")
def admin_dashboard(
    current_user: User = Depends(get_admin_user),
    db: Session = Depends(get_db)
):
    total_jobs = db.query(models.Job).count()

    total_applications = db.query(models.JobApplication).count()

    total_candidates = db.query(models.User).filter(
        models.User.role == "job_seeker"
    ).count()

    pending_reviews = db.query(models.JobApplication).filter(
        models.JobApplication.status == "pending"
    ).count()

    return {
        "message": "Welcome to Admin Dashboard",
        "Admin ID": current_user.id,
        "Admin Name": current_user.name,
        "Role": current_user.role,
        "total_jobs": total_jobs,
        "total_applications": total_applications,
        "total_candidates": total_candidates,
        "pending_reviews": pending_reviews
    }


from models import Job
from dependencies import get_admin_user

@app.post("/jobs", response_model=schemas.JobResponse, status_code=status.HTTP_201_CREATED)
def create_job(
    job: schemas.JobCreate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_admin_user)
):
    new_job = Job(
        title=job.title,
        company=job.company,
        description=job.description,
        location=job.location,
        salary=job.salary,
        job_type=job.job_type,
        created_by=current_admin.id
    )


    try:
        db.add(new_job)
        db.commit()
        db.refresh(new_job)

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Unable to create job due to database conflict"
        )


    return new_job





@app.get("/jobs", response_model=list[schemas.JobResponse])
def get_all_jobs(
    title: Optional[str] = None,
    location: Optional[str] = None,
    job_type: Optional[str] = None,
    min_salary: Optional[int] = None,
    max_salary: Optional[int] = None,
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=10, ge=1, le=100),
    db: Session = Depends(get_db)
):

    query = db.query(Job).filter(
        Job.is_active == True
    )

    # Search by job title
    if title:
        query = query.filter(
            Job.title.ilike(f"%{title}%")
        )

    # Filter by location
    if location:
        query = query.filter(
            Job.location.ilike(f"%{location}%")
        )

    # Filter by job type
    if job_type:
        query = query.filter(
            Job.job_type.ilike(f"%{job_type}%")
        )

    # Minimum salary
    if min_salary is not None:
        query = query.filter(
            Job.salary >= min_salary
        )

    # Maximum salary
    if max_salary is not None:
        query = query.filter(
            Job.salary <= max_salary
        )


    jobs = query.order_by(
        Job.created_at.desc()
    ).offset(skip).limit(limit).all()

    return jobs



@app.get("/jobs/{job_id}", response_model = schemas.JobResponse)
def get_job_by_id(
    job_id : int,
    db : Session = Depends(get_db)
):
    job = db.query(Job).filter(
        Job.id == job_id,
        Job.is_active == True
    ).first()

    if job is None:
        raise HTTPException(
            status_code = status.HTTP_404_NOT_FOUND,
            detail = "Job Not Found"
        )

    return job


@app.put("/jobs/{job_id}", response_model=schemas.JobResponse)
def update_job(
    job_id: int,
    job_data: schemas.JobUpdate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_admin_user)
):
    # 1. Find existing job
    existing_job = db.query(Job).filter(
        Job.id == job_id
    ).first()

    # 2. Check whether job exists
    if existing_job is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job not found"
        )

    # 3. Update job fields
    existing_job.title = job_data.title
    existing_job.company = job_data.company
    existing_job.description = job_data.description
    existing_job.location = job_data.location
    existing_job.salary = job_data.salary
    existing_job.job_type = job_data.job_type
    existing_job.is_active = job_data.is_active


    # 4. Save changes with error handling
    try:
        db.commit()
        db.refresh(existing_job)

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Unable to update job due to database conflict"
        )

    return existing_job


# Delete the job using job id


@app.delete("/jobs/{job_id}")
def delete_job(
    job_id: int,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_admin_user)
):
    # 1. Find job
    job = db.query(Job).filter(
        Job.id == job_id
    ).first()

    # 2. Check if job exists
    if job is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job not found"
        )


    # Delete job with error handling
    try:
        db.delete(job)
        db.commit()

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Unable to delete job due to database conflict"
        )

    return {
        "message": "Job deleted successfully",
        "job_id": job.id
    }



from models import JobApplication

@app.post(
    "/jobs/{job_id}/apply",
    response_model=schemas.JobApplicationResponse,
    status_code=status.HTTP_201_CREATED
)
def apply_for_job(
    job_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Only job seekers can apply
    if current_user.role != "job_seeker":
        raise HTTPException(
            status_code=403,
            detail="Only job seekers can apply for jobs"
        )

    # Check whether job exists and is active
    job = db.query(models.Job).filter(
        models.Job.id == job_id,
        models.Job.is_active.is_(True)
    ).first()

    if job is None:
        raise HTTPException(
            status_code=404,
            detail="Job not found or inactive"
        )

    # Check duplicate application
    existing_application = db.query(JobApplication).filter(
        JobApplication.user_id == current_user.id,
        JobApplication.job_id == job_id
    ).first()

    if existing_application:
        raise HTTPException(
            status_code=409,
            detail="You have already applied for this job"
        )

    # Create application
    new_application = JobApplication(
        user_id=current_user.id,
        job_id=job_id
    )

    db.add(new_application)

    try:
        db.commit()
        db.refresh(new_application)

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="You have already applied for this job"
        )

    return new_application

from schemas import JobApplicationResponse
@app.get(
    "/applications/my",
    response_model=list[schemas.MyApplicationResponse]
)
def get_my_applications(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    applications = (
        db.query(
            JobApplication.id,
            JobApplication.job_id,
            JobApplication.status,
            JobApplication.applied_at,
            models.Job.title.label("job_title"),
            models.Job.company.label("company"),
            models.Job.location.label("location"),
            models.Job.salary.label("salary")
        )
        .join(
            models.Job,
            JobApplication.job_id == models.Job.id
        )
        .filter(JobApplication.user_id == current_user.id)
        .order_by(JobApplication.applied_at.desc())
        .all()
    )

    return [
        {
            "id": app.id,
            "job_id": app.job_id,
            "status": app.status,
            "applied_at": app.applied_at,
            "job_title": app.job_title,
            "company": app.company,
            "location": app.location,
            "salary": app.salary
        }
        for app in applications
    ]

@app.get(
    "/admin/jobs/{job_id}/applicants",
    response_model=list[schemas.ApplicantResponse]
)
def get_job_applicants(
    job_id: int,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_admin_user)
):
    # Check whether job exists
    job = db.query(models.Job).filter(
        models.Job.id == job_id
    ).first()

    if job is None:
        raise HTTPException(
            status_code=404,
            detail="Job not found"
        )

    # Fetch applicants with user details
    applicants = (
        db.query(
            JobApplication.id.label("application_id"),
            User.id.label("user_id"),
            User.name.label("name"),
            User.email.label("email"),
            JobApplication.job_id,
            JobApplication.status,
            JobApplication.applied_at
        )
        .join(User, JobApplication.user_id == User.id)
        .filter(JobApplication.job_id == job_id)
        .order_by(JobApplication.applied_at.desc())
        .all()
    )

    return [
        {
            "application_id": applicant.application_id,
            "user_id": applicant.user_id,
            "name": applicant.name,
            "email": applicant.email,
            "job_id": applicant.job_id,
            "status": applicant.status,
            "applied_at": applicant.applied_at
        }
        for applicant in applicants
    ]


@app.patch("/applications/{application_id}/status")
def update_application_status(
    application_id: int,
    status_data: schemas.ApplicationStatusUpdate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_admin_user)
):
    # 1. Find application
    application = db.query(models.JobApplication).filter(
        models.JobApplication.id == application_id
    ).first()

    # 2. Check whether application exists
    if application is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Application not found"
        )

    # 3. Update application status
    application.status = status_data.status

    # 4. Save changes to PostgreSQL
    db.commit()
    db.refresh(application)

    # 5. Return updated application
    return {
        "message": "Application status updated successfully",
        "application_id": application.id,
        "user_id": application.user_id,
        "job_id": application.job_id,
        "status": application.status
    }
