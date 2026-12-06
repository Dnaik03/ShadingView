import { Routes, Route, Navigate } from 'react-router-dom'

import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import ForgotPassword from './pages/auth/ForgotPassword'
import ResetPassword from './pages/auth/ResetPassword'
import Profile from './pages/auth/Profile'

import Dashboard from './pages/Users/Dashboard'
import MyPalettes from './pages/Users/MyPalettes'
import CreatePalette from './pages/Users/CreateManulPalette'
import CreateImagePalette from './pages/Users/CreateImagePalette'
import UserAIPalette from './pages/Users/UserAIPalette'
import PaletteDetails from './pages/Users/PaletteDetails'
import Discover from './pages/Users/Discover'
import CuratedPaletteDetails from './pages/Users/CuratedPaletteDetails'
import Favourites from './pages/Users/Favourites'
import Playground from './pages/Users/Playground'
import ColourIntelligenceTest from './pages/Users/ColourIntelligence'
import ColourIntelligenceReport from './pages/Users/ColourIntelligenceReport';

import AdminDashboard from './pages/Admin/AdminDashboard'
import AdminUsers from './pages/Admin/AdminUsers'
import AdminDiscover from './pages/Admin/AdminDiscover'
import AdminManualPalette from './pages/Admin/AdminManualPalette'
import AdminImagePalette from './pages/Admin/AdminImagePalette'
import AdminAIPaletteTest from './pages/Admin/AdminAIPalette'
import AdminExternalPalette from './pages/Admin/AdminExternalPalette'

import ProtectedRoute from './components/ProtectRoute'
import AppLayout from './components/AppLayout'

function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/profile" element={<Profile />} />

      {/* Protected Application Routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/my-palettes" element={<MyPalettes />} />
          <Route path="/create-palette" element={<CreatePalette />} />
          <Route path="/create-image-palette" element={<CreateImagePalette />}/>
          <Route path="/create-ai-palette" element={<UserAIPalette />} />
          <Route path="/my-palettes/:id" element={<PaletteDetails />} />
          <Route path="/discover" element={<Discover />} />
          <Route path="/discover/:id" element={<CuratedPaletteDetails />} />
          <Route path="/favourites" element={<Favourites />} />
          <Route path="/playground" element={<Playground />} />
          <Route path="/colour-intelligence" element={<ColourIntelligenceTest />} />
          <Route path="/colour-intelligence/report/:paletteId" element={<ColourIntelligenceReport />} />

          <Route path="/admin-dashboard" element={<AdminDashboard />} />
          <Route path="/admin-users" element={<AdminUsers />} />
          <Route path="/admin-discover" element={<AdminDiscover />} />
          <Route path="/admin-manual-palette" element={<AdminManualPalette />} />
          <Route path="/admin-edit-palette/:id" element={<AdminManualPalette />} />
          <Route path="/admin-image-palette" element={<AdminImagePalette />} />
          <Route path="/admin-ai-palette" element={<AdminAIPaletteTest />} />
          <Route path="/admin-external-palette" element={<AdminExternalPalette />} />
        </Route>
      </Route>
    </Routes>
  )
}

export default App
