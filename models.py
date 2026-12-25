# DATABASE STRUCTURE 

from sqlalchemy import Column, Integer, String
from database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)

    name = Column(String(100), nullable=False)

    email = Column(String(150), unique=True, index=True, nullable=False)

    password = Column(String(255), nullable=False)

    role = Column(String(20), default="job_seeker", nullable=False)


from sqlalchemy import (
    Column, Integer, String, Boolean,
    DateTime, ForeignKey
)

from sqlalchemy.sql import func
from database import Base

class Job(Base):
    __tablename__ = "jobs"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(150), nullable=False)
    company = Column(String(150), nullable=False)
    description = Column(String, nullable=False)
    location = Column(String(150), nullable=False)
    salary = Column(Integer, nullable=True)
    job_type = Column(String(50), nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    created_by = Column(Integer, ForeignKey("users.id"), nullable=False)

from sqlalchemy import UniqueConstraint

class JobApplication(Base):
    __tablename__ = "job_applications"

    __table_args__ = (
        UniqueConstraint(
            "user_id",
            "job_id",
            name = "unique_user_job_application"
        ),
    )

    id = Column(Integer, primary_key = True, index = True)

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable = False
    )

    job_id = Column(
        Integer,
        ForeignKey("jobs.id"),
        nullable = False
    )

    status = Column(
        String(20),
        default = "pending",
        nullable = False
    )

    applied_at = Column(
        DateTime(timezone=True),
        server_default = func.now(),
        nullable = False
    )

