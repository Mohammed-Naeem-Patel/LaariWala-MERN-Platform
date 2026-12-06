# LaariWala – Hyperlocal Street Food Discovery & Ordering Platform

Full-stack MERN web application connecting **Foodies**, **Street Food Vendors (LaariWalas)**, and **Super Admins** with real-time Socket.io order updates, multi-category vendor onboarding, rich order customizations, and separate Cash vs. Online vendor earnings tracking.

## Key Features
- **Role-Based Workflows:** Dedicated experiences and access controls for Foodies, Vendors, and Admins.
- **Multi-Category Vendor Onboarding:** Vendors can register and manage multiple street food categories and menu offerings.
- **Order Customizations:** Support for **Eat Now** or **Parcel** modes, add-ons (such as Oil, Butter, and Cheese), and custom cooking instructions.
- **Real-Time Order Tracking:** Instant order status updates powered by **Socket.io**.
- **Split Earnings Visibility:** Separate tracking for **Cash** and **Online** vendor earnings.
- **Database Seeding:** Includes `seeder.js` to populate default static records for quick local testing and demonstrations.

## Tech Stack
- **Frontend:** React.js (Vite), Bootstrap 5, Socket.io Client
- **Backend:** Node.js, Express.js, Socket.io, JSON Web Tokens (JWT), Bcryptjs
- **Database:** MongoDB with Mongoose ODM

## Project Structure
```text
laariwala/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── seeder.js
│   └── server.js
├── frontend/
│   └── src/
├── .gitignore
└── README.md