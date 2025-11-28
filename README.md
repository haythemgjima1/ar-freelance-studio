# AR Freelance Studio

A modern freelance marketplace platform built with React and TypeScript, featuring AR preview capabilities, real-time chat, and comprehensive project management tools.

## 🎯 Features

### For Clients
- **Post Projects**: Create detailed project listings with requirements
- **Browse Freelancers**: Search and filter through freelancer profiles
- **Review Proposals**: Evaluate freelancer proposals and bids
- **Real-time Chat**: Communicate with freelancers instantly
- **AR Preview**: Visualize project outcomes with AR technology
- **Project Management**: Track project progress and milestones
- **Review System**: Rate and review completed work

### For Freelancers
- **Create Profile**: Build comprehensive professional profiles
- **Browse Projects**: Explore available project opportunities
- **Submit Proposals**: Bid on projects with custom proposals
- **Portfolio Management**: Showcase previous work and skills
- **Skills & Certifications**: Highlight expertise and credentials
- **Experience Timeline**: Display work history
- **Language Proficiency**: List spoken languages
- **Real-time Notifications**: Stay updated on project activities

### Platform Features
- **Authentication**: Secure user registration and login
- **Dashboard**: Personalized dashboards for clients and freelancers
- **Messaging System**: Built-in chat functionality
- **File Attachments**: Share files and documents
- **Notifications**: Real-time updates and alerts
- **Search & Filters**: Advanced filtering for projects and freelancers
- **Responsive Design**: Works seamlessly on all devices

## 🛠️ Technology Stack

### Frontend
- **Framework**: React 18
- **Language**: TypeScript
- **Build Tool**: Vite
- **UI Library**: shadcn/ui (Radix UI primitives)
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **State Management**: React Context API
- **Routing**: React Router DOM
- **Forms**: React Hook Form
- **HTTP Client**: Axios

### Backend
- **Platform**: Supabase
  - PostgreSQL Database
  - Authentication
  - Real-time subscriptions
  - Storage for file uploads
  - Edge Functions

### Additional Tools
- **Notifications**: Sonner (toast notifications)
- **Charts**: Recharts
- **Date Handling**: date-fns
- **Logging**: Winston

## 📁 Project Structure

```
ar-freelance-studio/
├── src/
│   ├── components/
│   │   ├── ui/                    # shadcn/ui components
│   │   ├── dashboard/             # Dashboard components
│   │   │   ├── ClientDashboard.tsx
│   │   │   ├── FreelancerDashboard.tsx
│   │   │   ├── ProjectForm.tsx
│   │   │   ├── ProfileEditor.tsx
│   │   │   └── ...
│   │   ├── Chat/                  # Chat components
│   │   ├── ChatBot/               # AI chatbot
│   │   ├── ARFeaturePreview.tsx
│   │   ├── Hero.tsx
│   │   ├── Navbar.tsx
│   │   └── Footer.tsx
│   ├── pages/
│   │   ├── Index.tsx              # Landing page
│   │   ├── Dashboard.tsx
│   │   ├── Login.tsx
│   │   ├── Signup.tsx
│   │   ├── BrowseProjects.tsx
│   │   ├── FindFreelancers.tsx
│   │   ├── ProjectDetail.tsx
│   │   ├── FreelancerDetail.tsx
│   │   └── ChatPage.tsx
│   ├── contexts/
│   │   └── AuthContext.tsx        # Authentication context
│   ├── controllers/
│   │   ├── ProfileController.ts
│   │   └── ProjectController.ts
│   ├── models/
│   │   ├── ProfileModel.ts
│   │   └── ProjectModel.ts
│   ├── integrations/
│   │   └── supabase/
│   │       ├── client.ts
│   │       └── types.ts
│   ├── lib/
│   │   └── utils.ts
│   └── App.tsx
├── supabase/
│   ├── migrations/                # Database migrations
│   └── functions/                 # Edge functions
├── public/
├── index.html
└── package.json
```

## 🚀 Installation

### Prerequisites
- Node.js 18+ and npm/yarn
- Supabase account
- Git

### Setup Steps

1. **Clone the repository**
   ```bash
   git clone https://github.com/haythemgjima1/ar-freelance-studio.git
   cd ar-freelance-studio
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Configure Environment Variables**
   
   Create a `.env` file in the root directory:
   ```env
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. **Set up Supabase**
   - Create a new Supabase project
   - Run the migrations in `supabase/migrations/`
   - Configure authentication providers
   - Set up storage buckets for file uploads

5. **Run Development Server**
   ```bash
   npm run dev
   # or
   yarn dev
   ```

6. **Open in Browser**
   - Navigate to `http://localhost:5173`

## 💻 Usage

### For Clients

1. **Sign Up/Login**
   - Create an account as a client
   - Complete your profile

2. **Post a Project**
   - Navigate to Dashboard
   - Click "Post New Project"
   - Fill in project details
   - Add requirements and budget
   - Publish project

3. **Review Proposals**
   - View submitted proposals
   - Compare freelancer profiles
   - Message freelancers
   - Accept proposals

4. **Manage Projects**
   - Track project progress
   - Communicate via chat
   - Review deliverables
   - Leave feedback

### For Freelancers

1. **Create Profile**
   - Sign up as a freelancer
   - Build comprehensive profile
   - Add skills and experience
   - Upload portfolio items

2. **Browse Projects**
   - Explore available projects
   - Filter by category, budget, skills
   - View project details

3. **Submit Proposals**
   - Write custom proposals
   - Set your bid amount
   - Explain your approach
   - Submit for review

4. **Deliver Work**
   - Communicate with clients
   - Upload deliverables
   - Request feedback
   - Build reputation

## 🏗️ Architecture

### MVC Pattern
- **Models**: Data structures and business logic
- **Views**: React components (pages and UI)
- **Controllers**: Business logic coordination

### Key Features Implementation

#### Authentication
- Supabase Auth for user management
- Protected routes with AuthContext
- Role-based access (client/freelancer)

#### Real-time Chat
- Supabase real-time subscriptions
- Message persistence
- File attachment support

#### AR Preview
- AR.js or similar for AR capabilities
- 3D model visualization
- Project outcome previews

## 🔧 Configuration

### Supabase Setup

1. **Database Tables**
   - profiles
   - projects
   - proposals
   - messages
   - reviews
   - notifications

2. **Storage Buckets**
   - profile-photos
   - project-files
   - portfolio-items

3. **Row Level Security**
   - Configured for data protection
   - User-specific access controls

## 📱 Responsive Design

The platform is fully responsive and works on:
- Desktop (1920px+)
- Laptop (1024px - 1919px)
- Tablet (768px - 1023px)
- Mobile (320px - 767px)

## 🚀 Deployment

### Build for Production

```bash
npm run build
# or
yarn build
```

### Deploy Options
- **Vercel**: Automatic deployment from GitHub
- **Netlify**: Drag-and-drop or Git integration
- **Supabase Hosting**: Native Supabase deployment

## 📝 License

This project is available for educational and commercial purposes.

## 👨‍💻 Author

**Haythem Gjima**
- GitHub: [@haythemgjima1](https://github.com/haythemgjima1)
- Email: haythemgjima5@gmail.com

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 🙏 Acknowledgments

- shadcn/ui for beautiful UI components
- Supabase for backend infrastructure
- Lucide for icons
- Tailwind CSS for styling

---

**Note**: This platform requires an active internet connection for real-time features and data synchronization.
