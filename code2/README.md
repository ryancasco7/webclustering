# BEED TNA Clustering System

A comprehensive Web-Clustering Based Analysis System for the BEED Department Extension Program that manages Training Needs Assessment (TNA) using web clustering techniques (K-Means) to identify and analyze teacher competency gaps and recommend training interventions.

## Features

### For Teachers
- **Assessment Tool**: Complete the BEED TNA with 13 competency areas using a 5-point scale
- **Personal Dashboard**: View assessment results and personalized recommendations
- **Results Visualization**: Interactive charts and detailed competency analysis
- **Training Recommendations**: Get personalized training suggestions based on cluster analysis

### For Administrators
- **User Management**: Manage teacher accounts and view user information
- **Assessment Management**: Deploy and manage assessment tools
- **Dataset Upload**: Upload Excel datasets for bulk analysis
- **Clustering Analysis**: Run K-Means clustering on assessment data
- **Dashboard Analytics**: Comprehensive visualizations and insights
- **Search Functionality**: Find teachers by name or username
- **Training Recommendations**: Manage and deploy training recommendations

## Technology Stack

### Backend
- **Node.js** with Express.js
- **MongoDB** with Mongoose
- **JWT** for authentication
- **ML-KMeans** for clustering analysis
- **Multer** for file uploads
- **XLSX** for Excel file processing

### Frontend
- **React.js** with React Router
- **Bootstrap 5** for UI components
- **Recharts** for data visualization
- **Axios** for API calls
- **React Toastify** for notifications

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

### Backend Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment variables:**
   Create a `.env` file in the server directory:
   ```env
   NODE_ENV=development
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/beed-tna-system
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   JWT_EXPIRE=7d
   ```

3. **Start MongoDB:**
   Make sure MongoDB is running on your system.

4. **Start the server:**
   ```bash
   npm run server
   ```

### Frontend Setup

1. **Navigate to client directory:**
   ```bash
   cd client
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm start
   ```

### Running the Full Application

From the root directory:
```bash
npm run dev
```

This will start both the backend server (port 5000) and frontend development server (port 3000).

## Usage

### Initial Setup

1. **Create an Administrator Account:**
   - Visit `http://localhost:3000/register`
   - Select "Administrator" role
   - Complete registration

2. **Set up Assessment Tool:**
   - Login as administrator
   - Navigate to Tools section
   - Create/configure the BEED TNA assessment tool

3. **Create Teacher Accounts:**
   - Teachers can register themselves, or
   - Administrators can create accounts for teachers

### For Teachers

1. **Login** with your credentials
2. **Take Assessment** - Complete the 13 competency areas assessment
3. **View Results** - See your personalized results and recommendations
4. **Access Training** - Get training recommendations based on your cluster

### For Administrators

1. **Login** with administrator credentials
2. **Manage Users** - View and manage teacher accounts
3. **Upload Datasets** - Upload Excel files for bulk analysis
4. **Run Clustering** - Execute K-Means clustering analysis
5. **View Analytics** - Access comprehensive dashboard and insights
6. **Manage Training** - Create and deploy training recommendations

## Competency Areas

The system evaluates 13 key competency areas:

1. Content Knowledge
2. Pedagogical Knowledge
3. ICT Integration
4. Classroom Management
5. Assessment and Evaluation
6. Professional Development
7. Community Engagement
8. Research and Innovation
9. Leadership and Management
10. Cultural Sensitivity
11. Special Needs Education
12. Environmental Education
13. Values Education

## Clustering Analysis

The system uses K-Means clustering to group teachers based on their competency profiles:

- **ICT-Focused Educators**: Strong in technology integration
- **Classroom Management Experts**: Excellent in classroom control and management
- **Community Engagement Leaders**: Strong in community involvement
- **Educational Leaders**: High leadership and management skills
- **General Development Cluster**: Balanced profiles requiring comprehensive development

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Assessment
- `GET /api/assessment/tool` - Get active assessment tool
- `POST /api/assessment/submit` - Submit assessment responses
- `GET /api/assessment/my-results` - Get user's assessment results

### Admin
- `GET /api/admin/users` - Get all users with search
- `GET /api/admin/assessments` - Get all assessments
- `POST /api/admin/assessment-tool` - Create/update assessment tool
- `POST /api/admin/upload-dataset` - Upload Excel dataset

### Analysis
- `POST /api/analysis/run-clustering` - Run K-means clustering
- `GET /api/analysis/clusters` - Get all clusters
- `GET /api/analysis/dashboard` - Get dashboard statistics
- `GET /api/analysis/teacher/:id` - Get teacher analysis

## File Structure

```
beed-tna-clustering-system/
├── client/                 # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── contexts/       # React contexts
│   │   └── ...
│   └── package.json
├── server/                 # Node.js backend
│   ├── models/            # MongoDB models
│   ├── routes/            # API routes
│   ├── middleware/        # Custom middleware
│   └── index.js
├── package.json
└── README.md
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions, please contact the BEED Department Extension Program team.
