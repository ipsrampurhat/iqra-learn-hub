# IQRA Connect

Build IQRA Education Management System

I want to build a complete, professional, modern web-based School/Education Management System for IQRA PUBLIC MISSION.

Project name: IQRA Education Management App

This application will act as the central digital management system for the institution. It should connect students, guardians, teachers, office staff, accountants, transport staff and administrators within one application.

The application must be fully responsive and work properly on desktop, laptop, tablet and mobile devices. The admin side should be especially convenient on desktop while still being fully usable from mobile.

Please design the application yourself using a clean, scalable and professional structure. You can decide the best internal architecture, database structure, relationships, workflows and technical implementation.

Do not create only static UI pages. The modules, forms, calculations, filters, permissions, reports and workflows described below should actually work together.

User Types and Access

The system must support the following user roles:

Super Admin

Has complete control over the entire application, including users, settings, permissions and every module.

Office / Admin Staff

Can mainly manage students, admissions, notices and other administrative operations allowed by the Super Admin.

Accountant

Can manage fees, payments, receipts, dues and financial reports.

Teacher

Can access assigned classes and students, take attendance, publish homework, enter exam marks and add remarks.

Transport Staff

Can access their assigned bus/routes, route student lists and bus attendance.

Guardian

Can only access information related to their own child or children.

Student

Can access their own profile, attendance, homework, examinations, results, notices and other allowed information.

Make sure every role sees only the pages and information they are authorized to access.

Admin Dashboard

Create a useful dashboard that immediately gives management an overview of the institution.

Show important information such as:

Total students

Total teachers

Total transport students

Total transport routes

Today's student attendance

Today's teacher attendance

Today's fee collection

Monthly fee collection

Total outstanding dues

Total late fees

New admissions

Upcoming exams

Pending homework

Latest notices

Also show important alerts such as:

Fee dues

New admissions

Student absences

Upcoming exams

Important notices

Transport-related updates

Make the dashboard visual and easy to understand using useful summary cards, charts or other suitable visual elements without making it cluttered.

Student Management

Create a complete Student Management section.

It should allow authorized users to:

Add students

View all students

Search and filter students

Open detailed student profiles

Edit student information

Deactivate/archive students

Generate student ID cards

Promote students to another class/session

Store student documents

View student academic progress

Export student information

Avoid permanently deleting important student records unless absolutely necessary. Prefer deactivation or archiving so historical data remains available.

Add Student

The student registration form should contain:

Student Information

Automatically generated Student ID

Student name

Date of birth

Gender

Class

Section

Roll number

Admission date

Student photograph

Allow the student's photo to be uploaded from a device and also captured directly using a mobile phone camera where supported.

Student IDs should follow a format similar to:

IQRA-STU-2026-0001

Parent / Guardian Information

Include:

Father's name

Mother's name

Guardian name when applicable

Guardian relationship

Guardian mobile number

WhatsApp number

The system must support cases where the student's parents are unavailable or separated and another guardian is responsible for the student.

Government School Information

Store:

Government school name

Government school ID number

Government school class

Academic session

Address

Include:

Village

Post Office

Police Station

District

PIN code

Full address

Student Transport Information

While adding or editing a student, allow the administrator to select whether transport is required.

If transport is enabled, allow selection of:

Route

Bus number

Pickup point

Pickup time

Drop point

Drop time

Traveling fee

The selected route and transport information should stay connected with the Transport Management section.

Student Profile

Create a detailed and clean Student Profile page.

It should bring together the student's important information such as:

Personal details

Guardian information

Class and academic information

Government school information

Address

Transport information

Fee information

Attendance

Homework

Examination history

Results

Documents

Previous class/session history

Receipts

Provide clear actions such as Edit Student, Generate ID Card and other relevant actions based on the logged-in user's permission.

Student ID Card

Allow an authorized user to generate a professional Student ID Card with one click.

The card should contain:

IQRA PUBLIC MISSION

IQRA logo

Student photograph

Student name

Student ID

Class

Roll number

Government school

Guardian name

Guardian mobile number

Academic session

QR code

Provide:

Generate → Preview → PDF → Print

The ID card design should be professional and suitable for actual printing.

Student Promotion

Create a bulk Student Promotion feature.

For example:

Class III → Class IV

The administrator should be able to:

Select a class → Select students → Choose the new class/session → Promote → Confirm

When a student is promoted:

Update the current class

Update the academic session

Allow the roll number to be updated

Preserve the student's previous class and session history

Do not overwrite historical academic information.

Teacher Management

Create a complete Teacher Management section.

It should include:

Add Teacher

Teacher List

Teacher Search

Teacher Profile

Edit Teacher

Deactivate Teacher

Generate Teacher ID Card

Generate Offer Letter

Duty Time

Salary

Teacher Attendance

Salary History

Add Teacher

The teacher form should contain:

Personal Information

Automatically generated Teacher ID

Teacher name

Photograph

Mobile camera photo capture

Date of birth

Father's/Mother's name

Address

Mobile number

WhatsApp number

Email

Teacher ID format should look similar to:

IQRA-TCH-2026-001

Academic Information

Include:

Qualification

Subject

Specialization

Experience

B.Ed. or other qualification

Job Information

Include:

Designation

Joining date

Assigned class

Assigned subject

Duty time

Working days

Employment status

Salary Information

Include:

Monthly salary

Salary payment date

Salary status

Salary history

Teacher Profile

The Teacher Profile should show all important information in one place including:

Personal details

Academic qualifications

Job information

Assigned classes

Assigned subjects

Duty schedule

Attendance

Salary

Salary history

Authorized users should be able to edit the teacher, deactivate the teacher, generate an ID card and generate an offer letter from this page.

Teacher Offer Letter

From a Teacher Profile, provide a:

Generate Offer Letter

function.

The generated offer letter should automatically include:

IQRA logo

Teacher name

Designation

Subject

Joining date

Duty time

Salary

Terms and conditions

Authorized signature section

Provide:

Preview → PDF → Print

Make the document look like a real professional institutional offer letter.

Teacher ID Card

Generate printable Teacher ID Cards containing:

Photograph

Teacher name

Teacher ID

Designation

Subject

Mobile

Joining date

QR code

IQRA logo

Provide preview, PDF and print functionality.

Fees Management

Create a complete Fees Management system.

The system should support the following fee heads:

Monthly Guide Fee

Traveling Fee

Extra Guide Fee

Hostel Fee

Other Fee

Discount / Concession

Late Fee

These should combine to calculate the student's total payable fee.

Fee structures should be configurable so the administration can change them when necessary.

Automatic Monthly Fees

Generate monthly student fees automatically.

Default monthly due date:

5th of every month

After the due date, apply:

₹20 late fee per day

For example:

Original Fee: ₹5,300
Late by: 5 days
Late Fee: ₹100
Total Payable: ₹5,400

The payable amount should consider all applicable items:

Monthly Guide Fee

Traveling Fee

Extra Guide Fee

Hostel Fee

Other Fee
− Discount

Late Fee
− Amount already paid

The system should always clearly show the calculation to the accountant/admin.

Fee Collection

Create a fast Fee Collection page designed for everyday office use.

Allow students to be searched using:

Student ID

Student name

Mobile number

After selecting a student, clearly show:

Monthly Guide Fee

Traveling Fee

Extra Guide Fee

Hostel Fee

Other Fee

Previous due

Discount

Late fee

Total payable

Amount already paid

Remaining due

Support payment methods:

Cash

UPI

Bank Transfer

The system should support full payments as well as partial payments and keep an accurate payment history.

Digital Money Receipt

Whenever a payment is confirmed, automatically generate a digital money receipt.

Receipt numbers should follow a format similar to:

IQRA-REC-2026-000001

The receipt should include:

IQRA logo

Organization name

Student name

Student ID

Class

Guardian name

Fee month

Fee breakdown

Paid amount

Payment method

Receipt number

Date

Authorized signature area

Provide:

PDF → Print → Share

Receipts should look professional enough to give directly to guardians.

Due Fee Management

Create a dedicated Due Fees section.

Show information such as:

Student name

Student ID

Class

Fee month

Original fee

Paid amount

Outstanding due

Number of late days

Late fee

Total payable

Provide useful filtering by class, month, due amount and other suitable criteria.

Include a way to send or prepare fee reminders for guardians.

Transport / Bus Management

Transport Management should be a major independent module.

Include:

Bus List

Route Management

Pickup Points

Route-wise Students

Route-wise Student Count

Route-wise Traveling Fee

Driver Details

Helper Details

Pickup Time

Daily Bus Attendance

Transport Reports

Route Management

Allow administrators to create routes such as:

Route 01

Route 02

Route 03

Route 04

Route 05

Each route should contain:

Route name

Route number

Bus number

Driver name

Driver mobile number

Helper name

Helper mobile number

Pickup time

Arrival time

Traveling fee

Active/Inactive status

Route Stops

Each route can contain multiple stops.

For example:

Route 01

Rampurhat

Bogtui

Munsuba Mor

IQRA

Each stop should store:

Stop name

Pickup time

Drop time

Student count

The student count should update automatically based on the students assigned to that stop.

Route-wise Students

When opening a route, show its students in an easy-to-read list.

For example:

Student | Class | Pickup Point | Traveling Fee

Also display the total number of students on that route.

When a student's route or pickup point changes, the Transport module should update automatically.

Transport Summary

Provide a summary showing:

Route | Students | Monthly Collection

The application should automatically calculate:

Total students per route

Monthly traveling-fee collection per route

Overall transport student count

Overall transport fee collection

Daily Bus Attendance

Create daily bus attendance for every route.

For example:

Route 01 — Today

Total Students: 32

Boarded: 29

Absent: 3

Transport staff should be able to mark bus attendance conveniently from a mobile device.

They should only see the route or bus assigned to them.

Student Attendance

Create daily Student Attendance.

Teachers/admin should be able to mark:

Present

Absent

Leave

Provide:

Daily attendance

Monthly attendance

Attendance percentage

Class-wise attendance reports

Individual attendance history

Attendance should be connected with student profiles and guardian/student dashboards.

Teacher Attendance

Create Teacher Attendance with:

Present

Absent

Leave

Duty time

Daily attendance

Monthly attendance

Attendance reports

Teacher attendance history should remain available for administrative review.

Homework Management

Teachers and authorized admins should be able to create homework.

Include:

Class

Subject

Homework details

PDF/Image attachments

Submission date

Homework status

Students and guardians should see relevant homework under a clear section such as:

Today's Homework

Teachers should only create/manage homework for classes or subjects they are authorized to manage.

Examination Management

Create an Examination module.

Allow administrators/teachers to create examinations with:

Exam name

Class

Subject

Exam date

Full marks

Exam routine

Admit card

Exam notice

Make upcoming examinations visible to relevant students and guardians.

Result Management

Create a complete Results system.

Support:

Marks entry

Subject-wise marks

Total marks

Percentage

Grade

Teacher remarks

Progress report

Result PDF

Previous examination and assessment results must remain available as historical records.

Students and guardians should only be able to see their own results.

Notice Management

Create a Notice module.

Authorized administrators should be able to create notices with:

Notice title

Description

Date

Attachment

Target audience

The target audience may be:

All Students

Guardians

Teachers

A specific class

Transport students

Important notices should support notifications.

Users should only see notices relevant to them.

Admission Management

Create a complete Admission section including:

New Admission

Admission Enquiry

Online Admission Form

Document Upload

Verification

Admission Approval

Student ID Generation

Fee Setup

Admission Receipt

The admission workflow should make it easy for office staff to follow an applicant from initial enquiry through successful admission.

After approval, the admitted student should become a normal student record in the main Student Management system without needing duplicate data entry.

Report Center

Create a centralized Report Center.

Reports should be filterable by relevant dates, classes, sessions, students and other suitable criteria.

Student Reports

Total Students

Class-wise Students

New Admissions

Student List

Attendance Report

Fee Reports

Daily Collection

Monthly Collection

Yearly Collection

Due Report

Late Fee Report

Payment History

Class-wise Collection

Transport Reports

Route-wise Students

Bus-wise Students

Pickup Point-wise Students

Traveling Fee Collection

Daily Bus Attendance

Teacher Reports

Teacher List

Teacher Attendance

Salary Report

Duty Report

Academic Reports

Examination Report

Result Report

Homework Report

Attendance Report

Provide suitable PDF and Excel export options for reports.

Guardian Dashboard

Create a simple and mobile-friendly Guardian Dashboard.

A guardian should only see their own child or children.

For each child provide:

Profile

Attendance

Homework

Fees

Receipts

Examinations

Results

Notices

Bus / Route information

Progress

If one guardian has multiple children, make it easy to switch between them.

Guardian Fee Screen

Clearly show:

Total Fee

Paid Amount

Due Amount

Late Fee

Payment history

Receipts

Pay Now option

Student Dashboard

Create a simple Student Dashboard showing the student's own:

Profile

Homework

Attendance

Examinations

Results

Notices

Academic progress

Students must not be able to access another student's information.

User Permissions

Implement clear role-based permissions throughout the entire application.

Default permissions should approximately follow:

Super Admin

Full access.

Office Admin

Students, Admissions, Notices and permitted administrative functions.

Accountant

Fees, Receipts and Fee Reports.

Teacher

Assigned students/classes, Attendance, Homework, Exams, Marks and Remarks.

Transport Staff

Assigned Bus/Route and Bus Attendance.

Guardian

Own child/children only.

Student

Own information only.

The Super Admin should also be able to manage users and permissions as required.

Settings

Create a comprehensive Settings section for administrators.

Allow management of:

IQRA logo

Organization name

Address

Mobile

WhatsApp

Email

Academic session

Classes

Fee structure

Monthly due date

Late fee amount

Student ID card design

Money receipt design

Teacher offer letter design

Notification settings

User management

Backup settings

Security settings

Important values such as the due date and late fee should be configurable rather than permanently fixed.

Important Automatic Behaviors

The following actions should happen automatically wherever applicable:

Generate Student IDs such as IQRA-STU-2026-0001.

Generate Teacher IDs such as IQRA-TCH-2026-001.

Generate monthly fees for students.

Use the 5th day of the month as the default fee due date.

Calculate ₹20 per day as the default late fee after the due date.

Generate a digital money receipt after payment.

Add the appropriate Traveling Fee when transport/route is assigned to a student.

Update route-wise student counts automatically when transport assignments change.

Calculate route-wise traveling-fee collection automatically.

Preserve previous class/session information whenever students are promoted.

Allow student and teacher photos to be captured directly using a mobile camera.

Notify relevant users about important notices.

All of these values should stay connected so information does not need to be entered repeatedly in different parts of the system.

Security and Data Safety

The system will contain important student, guardian, staff and financial information, so security is important.

Include:

Secure login

Role-based permissions

Password changing

Option for OTP / two-factor authentication

Backup capability

Activity logs

Records showing who edited important information and when

Deactivate/archive instead of blindly deleting important records

Restricted access to sensitive information

Keep important historical records such as payments, receipts, attendance, results, promotions and salary records protected from accidental loss.

Activity History

For important administrative actions, maintain useful history so the Super Admin can understand what happened.

For example:

Who created a student

Who edited student information

Who recorded a payment

Who changed fee information

Who promoted a student

Who changed examination marks

Who deactivated a student or teacher

Date and time of important actions

Present this in a simple and understandable way rather than making the interface unnecessarily technical.

Search, Filters and Everyday Usability

This system will be used regularly by office staff, teachers and accountants, so make common tasks fast.

Provide good search and filtering wherever useful.

For example, users should easily be able to find records using:

Student ID

Student name

Mobile number

Class

Section

Roll number

Academic session

Route

Fee month

Payment status

Teacher

Date

Lists should support useful sorting, pagination or other suitable methods when data becomes large.

UI and Design

The application should look like a real professional school management product, not a generic demo dashboard.

Use a:

Clean

Modern

Professional

Simple

Fast

Mobile-friendly

design.

Use IQRA PUBLIC MISSION branding consistently throughout the application.

The logo, institution name, typography, spacing, components and overall visual style should remain consistent.

Use clear navigation and avoid overcrowding screens.

Forms should be easy for non-technical staff to use.

Tables should be readable and provide useful actions without becoming cluttered.

Use confirmation dialogs before important actions such as promotion, deactivation or financial changes.

Show clear success and error messages after important actions.

Main Admin Navigation

Organize the main administration area around:

Dashboard

Students

Teachers

Fees

Transport

Attendance

Homework

Exams

Results

Notices

Admissions

Reports

Settings

You may improve the navigation structure if there is a cleaner and more convenient approach, but do not remove the required functionality.

Data Connectivity

All major information in the system should be connected.

For example:

A student should have one central profile, and their fees, attendance, homework, transport assignment, exams, results, guardian information, receipts and academic history should connect back to that profile.

Similarly, teacher assignments should connect to the relevant classes, subjects, homework, attendance and examinations.

Transport routes should connect with the students assigned to them.

Avoid making separate disconnected modules that require the same information to be manually entered multiple times.

Scalability

Build the application in a way that will remain manageable as IQRA grows.

It should be possible in the future to increase:

Number of students

Number of teachers

Number of classes

Number of academic sessions

Number of buses

Number of routes

Number of users

Number of branches

without having to redesign the entire application.

Keep the system flexible enough for future expansion.

Final Goal

The main goal is to bring the important operations of IQRA PUBLIC MISSION into one connected digital system:

Student → Teacher → Guardian → Fees → Transport → Attendance → Homework → Examination → Result → Reports

The finished application should reduce repetitive manual work, make records easy to find, automatically perform routine calculations and updates, and give each type of user a simple experience focused only on the information and actions relevant to them.

Please build this as a serious, production-style education management application rather than a prototype.

You can decide the best technical implementation and internal logic yourself. Focus on making every required workflow connected, practical, secure and convenient for real everyday use.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://iqra-learn-hub.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/a554d5fa-2dca-402b-a7fe-5279da0f4c9c).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
