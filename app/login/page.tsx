"use client"

import { useState } from "react"
import { Mail, Lock, Eye, EyeOff, ArrowRight, Loader2, AlertCircle } from "lucide-react"
import { useRouter } from "next/navigation"
import Navbar from "../../src/components/Navbar"
import { useAuth } from "../../lib/auth-context"

// User types and their dashboard routes
const USER_TYPES = {
  student: {
    label: "Student",
    route: "/student-dashboard",
    description: "Access your enrolled courses and progress"
  },
  trainer: {
    label: "Trainer", 
    route: "/trainer-dashboard",
    description: "Manage your training programs and students"
  },
  admin: {
    label: "Admin",
    route: "/admin-dashboard", 
    description: "System administration and analytics"
  },
  corporate: {
    label: "Corporate",
    route: "/corporate-dashboard",
    description: "Manage corporate training programs"
  }
}

// Demo credentials for testing
const DEMO_CREDENTIALS = {
  "student@trainin.com": { password: "password123", role: "student" },
  "trainer@trainin.com": { password: "password123", role: "trainer" },
  "admin@trainin.com": { password: "password123", role: "admin" },
  "corporate@trainin.com": { password: "password123", role: "corporate" }
}

export default function LoginPage() {
  const [formData, setFormData] = useState({
    email: "",
    password: ""
  })
  const [showPassword, setShowPassword] = useState(false)
  const [userType, setUserType] = useState("student")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const router = useRouter()
  const { login } = useAuth()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")
    setSuccess("")

    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1500))

      const { email, password } = formData
      
      // Check if using demo credentials
      if (DEMO_CREDENTIALS[email as keyof typeof DEMO_CREDENTIALS]) {
        const demoUser = DEMO_CREDENTIALS[email as keyof typeof DEMO_CREDENTIALS]
        
        if (demoUser.password === password) {
          // Update user type based on email
          setUserType(demoUser.role)
          
          // Store user info using auth context
          const userData = {
            email,
            role: demoUser.role,
            name: email.split('@')[0].charAt(0).toUpperCase() + email.split('@')[0].slice(1),
            isAuthenticated: true
          }
          login(userData)

          setSuccess(`Welcome! Redirecting to ${USER_TYPES[demoUser.role as keyof typeof USER_TYPES].label} dashboard...`)
          
          // Redirect after a short delay
          setTimeout(() => {
            router.push(USER_TYPES[demoUser.role as keyof typeof USER_TYPES].route)
          }, 1500)
          
          return
        }
      }

      // For non-demo credentials, check if email matches user type
      const emailPrefix = email.split('@')[0]
      const expectedRole = userType
      
      if (emailPrefix.toLowerCase().includes(expectedRole) || email.includes(expectedRole)) {
        // Store user info using auth context
        const userData = {
          email,
          role: expectedRole,
          name: emailPrefix.charAt(0).toUpperCase() + emailPrefix.slice(1),
          isAuthenticated: true
        }
        login(userData)

        setSuccess(`Welcome! Redirecting to ${USER_TYPES[expectedRole as keyof typeof USER_TYPES].label} dashboard...`)
        
        setTimeout(() => {
          router.push(USER_TYPES[expectedRole as keyof typeof USER_TYPES].route)
        }, 1500)
        
        return
      }

      // If no match found
      throw new Error("Invalid credentials. Please check your email and password.")

    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
    // Clear errors when user starts typing
    if (error) setError("")
  }

  const handleQuickLogin = (email: string) => {
    const demoUser = DEMO_CREDENTIALS[email as keyof typeof DEMO_CREDENTIALS]
    if (demoUser) {
      setFormData({
        email,
        password: demoUser.password
      })
      setUserType(demoUser.role)
      setError("")
    }
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <Navbar />
      
      <div className="flex items-center justify-center min-h-screen py-20">
        <div className="max-w-md w-full mx-auto px-4">
          <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8">
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold mb-2">Welcome Back</h1>
              <p className="text-gray-400">Sign in to your TRAININ account</p>
            </div>

            {/* Success Message */}
            {success && (
              <div className="mb-6 p-4 bg-green-900/20 border border-green-500/30 rounded-lg">
                <div className="flex items-center gap-2 text-green-400">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  <span className="text-sm">{success}</span>
                </div>
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="mb-6 p-4 bg-red-900/20 border border-red-500/30 rounded-lg">
                <div className="flex items-center gap-2 text-red-400">
                  <AlertCircle size={16} />
                  <span className="text-sm">{error}</span>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* User Type Selection */}
              <div>
                <label className="block text-sm font-medium mb-3">Login as</label>
                <div className="grid grid-cols-2 gap-3">
                  {Object.entries(USER_TYPES).map(([key, value]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setUserType(key)}
                      className={`px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                        userType === key
                          ? "bg-purple-600 text-white shadow-lg shadow-purple-500/25"
                          : "bg-gray-700 text-gray-300 hover:bg-gray-600 hover:shadow-lg"
                      }`}
                    >
                      <div className="text-center">
                        <div className="font-semibold">{value.label}</div>
                        <div className="text-xs opacity-75 mt-1">{value.description}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Email Field */}
              <div>
                <label htmlFor="email" className="block text-sm font-medium mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    disabled={isLoading}
                    className="w-full pl-10 pr-4 py-3 bg-gray-900 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-purple-500 transition-colors disabled:opacity-50"
                    placeholder="Enter your email"
                  />
                </div>
              </div>

              {/* Password Field */}
              <div>
                <label htmlFor="password" className="block text-sm font-medium mb-2">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type={showPassword ? "text" : "password"}
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    disabled={isLoading}
                    className="w-full pl-10 pr-12 py-3 bg-gray-900 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-purple-500 transition-colors disabled:opacity-50"
                    placeholder="Enter your password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    disabled={isLoading}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-300 disabled:opacity-50"
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>

              {/* Remember Me & Forgot Password */}
              <div className="flex items-center justify-between">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    disabled={isLoading}
                    className="w-4 h-4 text-purple-600 bg-gray-900 border-gray-600 rounded focus:ring-purple-500 focus:ring-2 disabled:opacity-50"
                  />
                  <span className="ml-2 text-sm text-gray-300">Remember me</span>
                </label>
                <a href="#" className="text-sm text-purple-400 hover:text-purple-300 transition-colors">
                  Forgot password?
                </a>
              </div>

              {/* Login Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-purple-600/50 text-white px-6 py-3 rounded-lg font-semibold transition-all duration-200 flex items-center justify-center disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <>
                    <Loader2 size={20} className="animate-spin mr-2" />
                    Signing In...
                  </>
                ) : (
                  <>
                    Sign In
                    <ArrowRight size={20} className="ml-2" />
                  </>
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="my-6 flex items-center">
              <div className="flex-1 border-t border-gray-600"></div>
              <span className="px-4 text-gray-400 text-sm">or</span>
              <div className="flex-1 border-t border-gray-600"></div>
            </div>

            {/* Quick Login Buttons */}
            <div className="space-y-3 mb-6">
              <h3 className="text-sm font-medium text-gray-300">Quick Login (Demo)</h3>
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(DEMO_CREDENTIALS).map(([email, user]) => (
                  <button
                    key={email}
                    type="button"
                    onClick={() => handleQuickLogin(email)}
                    disabled={isLoading}
                    className="p-3 bg-gray-900 border border-gray-600 rounded-lg text-xs hover:bg-gray-700 transition-colors disabled:opacity-50"
                  >
                    <div className="font-medium text-purple-400">{user.role}</div>
                    <div className="text-gray-400 truncate">{email}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Sign Up Link */}
            <div className="text-center">
              <p className="text-gray-400">
                Don't have an account?{" "}
                <a href="#" className="text-purple-400 hover:text-purple-300 transition-colors font-medium">
                  Sign up here
                </a>
              </p>
            </div>
          </div>

          {/* Additional Info */}
          <div className="mt-8 text-center">
            <p className="text-gray-400 text-sm">
              Need help? Contact us at{" "}
              <a href="mailto:support@trainin.com" className="text-purple-400 hover:text-purple-300">
                support@trainin.com
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
