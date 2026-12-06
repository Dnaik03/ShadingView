# 🎨 ShadingView

### Shade it. Save it. View it.

**A Complete Colour Palette & Brand Kit Workspace**

ShadingView is a web-based colour palette and brand kit management platform that enables users to create, explore, customize, analyze, and experiment with colour systems.

It brings palette generation, shade management, colour intelligence, brand combinations, and visual design previews together in one workspace.

---

## 🧰 Technology Stack

| Technology | Purpose |
|---|---|
| React | Frontend library |
| TypeScript | Type safety |
| Vite | Development and build tooling |
| Tailwind CSS | UI styling |
| Supabase | Backend and database platform |
| PostgreSQL | Relational database |
| Supabase Auth | Authentication and session management |
| Supabase Edge Functions | Server-side operations |
| Groq API | AI-powered palette generation |
| Lucide React | Icons |
| Git & GitHub | Version control |
| Vercel | Deployment and hosting |

---

## ✨ Core Features

### 1. User Dashboard
- Overview of personal palettes, favourites, and shade collections.
- Recently accessed palettes.
- Curated palette inspiration.
- Quick navigation to major application features.

### 2. Palette Creation & Management

ShadingView provides three ways to create personal colour palettes:

- **Manual Creation:** Select and organize base colours manually.
- **Image / Document Extraction:** Extract colours from uploaded images and PDF documents.
- **AI Generation:** Generate colour palettes using the Groq API.

**Palette Management**
- Search, filter, and sort saved palettes.
- Edit palette details and base colours.
- Paginated palette listing.
- Customize generated and extracted palettes.

**Shade Card Generation**

Generate individual shade cards for each base colour.

- Lighter shades: L1 to L6.
- Darker shades: D1 to D6.
- Editable shade colours and usage recommendations.
- Custom shade libraries for individual palettes.

**Supported extraction formats:** PNG, JPG, JPEG, WEBP, and PDF.

### 3. Discover & Curated Palettes

Explore administrator-published palettes for colour and branding inspiration.

- Search and filter by colour, colour family, industry, mood, and style.
- Browse curated brand cards.
- View complete palette details and shade cards.
- Save palettes to favourites.

### 4. Favourites

A dedicated collection of saved curated palettes.

- View and manage favourite palettes.
- Open complete palette details.
- Remove saved favourites.
- Copy curated palettes into My Palettes.
- Customize copied palettes without modifying the original.

### 5. Colour Playground

An interactive workspace for experimenting with brand colours and creating practical design combinations.

**Colour Combination Studio**

Select a palette and experiment with its base colours and shade variations across multiple design previews.

**Website Previews**
- Homepage
- Product Page
- Gallery Page
- Pricing Page
- About Us
- Profile Page

**Mobile Application Previews**
- Home Tab
- Profile Tab
- Product Tab
- Social Media Tab
- Notifications
- Login / Signup

**Marketing & Branding Previews**
- Social Media Posts
- Bi-fold Flyers (Front & Back)
- Two-fold Flyers (Front & Back)
- Tri-fold Flyers (Front & Back)
- Business Cards (Three design variations)
- Brochures
- Presentations

**Combination Management**
- Light and Dark mode previews.
- Generate and shuffle colour combinations.
- Save combinations with associated design components.
- Apply saved combinations to other components.
- Rename, edit, and delete saved combinations.
- Export individual combinations or complete collections.

**Export Options**

| Format | Supported |
|---|---|
| PNG | Yes |
| JPG | Yes |
| PDF | Yes |

Exports support portrait and landscape layouts, including palette information, base colours, shade cards, and design previews.

### 6. Colour Intelligence

A structured colour analysis workspace that provides insights into the visual characteristics and usability of a selected palette.

**Analysis Modules**

- **Palette Overview:** Base colours, shade cards, combinations, and creative insights.
- **Palette Personality:** Visual character and personality of the palette.
- **Palette Structure:** Base colour overview, harmony, and balance.
- **Colour Readability:** Readability analysis for everyday text, large text, and extra-clear text.
- **Colour Pairing:** Explore two, three, four, and five-colour combinations.
- **Creative Insights:** Logic-based suggestions, warnings, and opportunities.
- **Shade Library:** Detailed shade variations, key colours, notes, and suggested usage.

---

## 🛡️ Admin Panel

ShadingView includes a dedicated administrative workspace for managing users, curated palettes, and platform activity.

### 1. Admin Dashboard
- Platform statistics and activity metrics.
- User and palette activity monitoring.
- Period-based activity filters.
- Custom date-range reporting.

### 2. User Management
- View registered users and administrators.
- Search and filter user accounts.
- Assign administrator roles.
- Remove administrator privileges.
- Paginated user listing.

### 3. Discover Management

Administrators can create and manage curated palettes using four methods:

1. Manual Selection & Creation.
2. AI Palette Generation.
3. Image / Document Extraction.
4. External Link Extraction.

**Publishing Workflow**
- Create and customize palettes.
- Save palettes as drafts.
- Publish palettes to Discover.
- Archive previously published palettes.

---

## 🔐 Authentication & Profile Management

Powered by Supabase Authentication.

- Email and password registration.
- Email and password login.
- Google Sign-In / Sign-Up.
- Forgot password and password reset.
- Change password.
- Session management and persistence.
- Secure sign-out.
- User profile creation and management.
- Role-based access control for users and administrators.

---

## 🏗️ Project Structure

The application follows a modular React and TypeScript architecture, separating reusable components, application pages, authentication, services, and supporting assets.

```text
ShadingView/
│
├── public/
│   └── favicon.svg
│
├── src/
│   │
│   ├── assets/
│   │   ├── Admin Screens/
│   │   └── User Screens/
│   │
│   ├── components/
│   │   ├── colour-combination-studio/
│   │   ├── AppLayout.tsx
│   │   ├── ColourCombinationStudio...
│   │   ├── CreatePaletteModal.tsx
│   │   └── ProtectRoute.tsx
│   │
│   ├── hooks/
│   │   └── useAuth.tsx
│   │
│   ├── pages/
│   │   │
│   │   ├── Admin/
│   │   │   ├── AdminAIPalette.tsx
│   │   │   ├── AdminDashboard.tsx
│   │   │   ├── AdminDiscover.tsx
│   │   │   ├── AdminExternalPalette.tsx
│   │   │   ├── AdminImagePalette.tsx
│   │   │   ├── AdminManualPalette.tsx
│   │   │   ├── AdminShadeCard.tsx
│   │   │   └── AdminUsers.tsx
│   │   │
│   │   ├── auth/
│   │   │   ├── ForgotPassword.tsx
│   │   │   ├── Login.tsx
│   │   │   ├── Profile.tsx
│   │   │   ├── Register.tsx
│   │   │   └── ResetPassword.tsx
│   │   │
│   │   └── Users/
│   │       ├── ColourIntelligence.tsx
│   │       ├── ColourIntelligenceReport...
│   │       ├── CreateImagePalette.tsx
│   │       ├── CreateManualPalette.tsx
│   │       ├── CuratedPaletteDetails.tsx
│   │       ├── Dashboard.tsx
│   │       ├── Discover.tsx
│   │       ├── Favourites.tsx
│   │       ├── MyPalettes.tsx
│   │       ├── PaletteDetails.tsx
│   │       ├── Playground.tsx
│   │       └── UserAIPalette.tsx
│   │
│   ├── services/
│   │   ├── colour-intelligence/
│   │   └── Supabase.ts
│   │
│   ├── types/
│   │   └── culori.d.ts
│   │
│   ├── App.css
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
│
├── .env.local
├── .gitignore
├── eslint.config.js
└── index.html
```

---

## 🗄️ Backend & Database

ShadingView uses Supabase as its backend infrastructure.

**Key responsibilities include:**
- User authentication and profile management.
- Personal and curated palette storage.
- Base colour and shade card management.
- Favourite collections.
- Colour intelligence functionality.
- Platform activity tracking.
- Administrative data management.

PostgreSQL provides relational data storage, while Supabase Edge Functions support server-side operations.

---

## ⚙️ Getting Started

### Prerequisites

- Node.js
- npm
- Git
- A Supabase project

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/YOUR_USERNAME/shadingview.git
```

**2. Navigate to the project directory**

```bash
cd shadingview
```

**3. Install dependencies**

```bash
npm install
```

**4. Configure environment variables**

Create a `.env.local` file in the project root.

Add the required Supabase credentials:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Configure any additional API credentials required by the application.

**5. Start the development server**

```bash
npm run dev
```

**6. Build for production**

```bash
npm run build
```

**Important:** Never commit actual API keys, service-role keys, or other sensitive credentials to GitHub.

---

## 🌐 Deployment

ShadingView is designed for deployment through Vercel.

The application can be deployed by connecting the GitHub repository to Vercel, configuring the required environment variables, and deploying the production build.

---

## 👩‍💻 Developed & Maintained By

**Dhanashree Naik**

Software Product Developer | Full-stack Development | UI/UX | Application Design

- **Email:** [dhanashreenaik.work@gmail.com](mailto:dhanashreenaik.work@gmail.com)
- **LinkedIn:** [linkedin.com/in/dhanashree-naik](https://www.linkedin.com/in/dhanashree-naik)
- **GitHub:** [github.com/Dnaik03](https://github.com/Dnaik03)

---



<p align="center">
  <strong>ShadingView</strong><br/>
  <em>Shade it. Save it. View it.</em>
  <br/><br/>
  Built with creativity, colour, and code.
</p>