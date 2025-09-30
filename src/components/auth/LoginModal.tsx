import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  XIcon,
  LockIcon,
  User,
  EyeIcon,
  EyeOffIcon,
  AlertTriangleIcon,
  ShieldIcon,
} from 'lucide-react'
import { useUser } from '../../context/UserContext'
import { toast } from 'sonner'
import { useFormSecurity, SecurityHeaders } from '../../utils/security'

type LoginModalProps = {
  onClose: () => void
}

const LoginModal: React.FC<LoginModalProps> = ({ onClose }) => {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [passwordStrength, setPasswordStrength] = useState<number>(0)
  const [rememberMe, setRememberMe] = useState(false)
  const [savedUsernames, setSavedUsernames] = useState<string[]>([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const navigate = useNavigate()
  const { login } = useUser()

  // Use security hooks
  const {
    csrfToken,
    isLockedOut,
    recordLoginAttempt,
    sanitizeInput,
    logSecurityEvent,
  } = useFormSecurity()

  // Load saved usernames on mount
  useEffect(() => {
    console.log('🔄 LoginModal: Loading saved usernames...')
    const savedUsername = localStorage.getItem('rememberedUsername')
    const savedUsernamesList = localStorage.getItem('savedUsernames')
    
    console.log('💾 Saved username:', savedUsername)
    console.log('💾 Saved usernames list:', savedUsernamesList)
    
    // Test: Create sample data if none exists
    if (!savedUsernamesList) {
      const sampleUsernames = ['admin', 'admin123', 'testuser']
      localStorage.setItem('savedUsernames', JSON.stringify(sampleUsernames))
      setSavedUsernames(sampleUsernames)
      console.log('🧪 Created sample usernames:', sampleUsernames)
    }
    
    if (savedUsername) {
      setUsername(savedUsername)
      setRememberMe(true)
      console.log('✅ Loaded remembered username:', savedUsername)
    }
    
    if (savedUsernamesList) {
      try {
        const usernames = JSON.parse(savedUsernamesList)
        setSavedUsernames(usernames)
        console.log('✅ Loaded saved usernames:', usernames)
      } catch (error) {
        console.error('❌ Error parsing saved usernames:', error)
      }
    }
  }, [])

  // Check password strength
  useEffect(() => {
    if (!password) {
      setPasswordStrength(0)
      return
    }
    let strength = 0
    // Length check
    if (password.length >= 8) strength += 1
    // Contains number
    if (/\d/.test(password)) strength += 1
    // Contains lowercase
    if (/[a-z]/.test(password)) strength += 1
    // Contains uppercase
    if (/[A-Z]/.test(password)) strength += 1
    // Contains special character
    if (/[^A-Za-z0-9]/.test(password)) strength += 1
    setPasswordStrength(strength)
  }, [password])

  // Handle username suggestion selection
  const handleUsernameSelect = (selectedUsername: string) => {
    setUsername(selectedUsername)
    setShowSuggestions(false)
  }

  // Handle username input change
  const handleUsernameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setUsername(value)
    const shouldShow = value.length > 0 && savedUsernames.length > 0
    setShowSuggestions(shouldShow)
    console.log('🔍 Username change:', { value, shouldShow, savedUsernames })
    if (error) setError('') // Clear error when user starts typing
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    
    console.log('🔐 LoginModal: Starting login process');
    console.log('🔐 LoginModal: Username:', username);
    
    // Check if account is locked
    if (isLockedOut()) {
      setError(
        'Tài khoản tạm thời bị khóa do nhiều lần đăng nhập sai. Vui lòng thử lại sau.',
      )
      return
    }
    
    // Validate inputs
    const sanitizedUsername = sanitizeInput(username)
    if (!sanitizedUsername || !password) {
      setError('Vui lòng nhập tên đăng nhập và mật khẩu')
      return
    }
    
    // Log login attempt
    logSecurityEvent(
      `Đăng nhập với tên đăng nhập: ${sanitizedUsername}`,
      'info',
    )
    
    setIsLoading(true)
    
    try {
      console.log('🔐 LoginModal: Calling real API login');
      console.log('🔐 LoginModal: Credentials:', { username: sanitizedUsername, password: '***' });
      const success = await login({ username: sanitizedUsername, password });
      console.log('🔐 LoginModal: Login result:', success);
      console.log('🔐 LoginModal: Success type:', typeof success);
      
      if (success) {
        console.log('✅ LoginModal: Success!');
        // Record successful login
        recordLoginAttempt(true)
        // Log successful login
        logSecurityEvent(`Đăng nhập thành công: ${sanitizedUsername}`, 'info')
        
        // Handle remember me
        if (rememberMe) {
          console.log('💾 Saving remembered username:', sanitizedUsername)
          localStorage.setItem('rememberedUsername', sanitizedUsername)
          
          // Add to saved usernames list if not already exists
          const currentSaved = JSON.parse(localStorage.getItem('savedUsernames') || '[]')
          console.log('💾 Current saved usernames:', currentSaved)
          
          if (!currentSaved.includes(sanitizedUsername)) {
            const updatedSaved = [...currentSaved, sanitizedUsername].slice(-5) // Keep only last 5
            localStorage.setItem('savedUsernames', JSON.stringify(updatedSaved))
            setSavedUsernames(updatedSaved)
            console.log('✅ Updated saved usernames:', updatedSaved)
          } else {
            console.log('ℹ️ Username already in saved list')
          }
        } else {
          console.log('🗑️ Removing remembered username')
          localStorage.removeItem('rememberedUsername')
        }
        
        // Navigate to dashboard
        navigate('/dashboard')
        onClose()
        toast.success('Đăng nhập thành công', {
          description: `Xin chào, ${sanitizedUsername}!`,
          duration: 3000,
        })
      } else {
        console.log('❌ LoginModal: Failed!');
        // Record failed login attempt
        recordLoginAttempt(false)
        setError('Tên đăng nhập hoặc mật khẩu không đúng')
        logSecurityEvent(`Đăng nhập thất bại: ${sanitizedUsername}`, 'warning')
        // KHÔNG đóng form khi đăng nhập thất bại
        // Form sẽ vẫn mở để user thử lại
      }
    } catch (err) {
      console.error('💥 LoginModal: Error:', err);
      // Record failed login attempt
      recordLoginAttempt(false)
      setError(err instanceof Error ? err.message : 'Lỗi không xác định')
      logSecurityEvent(`Đăng nhập thất bại: ${sanitizedUsername}`, 'warning')
      // KHÔNG đóng form khi có lỗi
      // Form sẽ vẫn mở để user thử lại
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <SecurityHeaders />
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md relative overflow-hidden">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
          aria-label="Đóng"
        >
          <XIcon className="h-5 w-5" />
        </button>

        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-600 to-indigo-800 p-6 text-white">
          <div className="flex items-center">
            <div className="bg-white p-2 rounded-lg mr-4">
              <LockIcon className="h-6 w-6 text-indigo-600" />
            </div>
            <div>
              <h2 className="text-xl font-bold">Đăng Nhập Bảo Mật</h2>
              <p className="text-indigo-200">Đăng nhập để truy cập hệ thống</p>
            </div>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6">
          {/* Security indicator */}
          <div className="mb-4 flex items-center">
            <ShieldIcon className="h-4 w-4 text-green-600 mr-2" />
            <span className="text-xs text-green-600">Kết nối bảo mật</span>
            <input type="hidden" name="_csrf" value={csrfToken} />
          </div>

          {error && (
            <div className="mb-4 bg-red-50 border-l-4 border-red-500 p-4 text-red-700 flex items-center">
              <AlertTriangleIcon className="h-5 w-5 mr-2 text-red-500" />
              <p>{error}</p>
            </div>
          )}

          <div className="mb-4">
            <label
              htmlFor="username"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Tên đăng nhập
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <User className="h-5 w-5 text-gray-400" />
              </div>
              <input
                id="username"
                type="text"
                value={username}
                onChange={handleUsernameChange}
                onFocus={() => setShowSuggestions(username.length > 0 && savedUsernames.length > 0)}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                className="pl-10 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="Nhập tên đăng nhập"
                autoComplete="username"
                maxLength={50}
              />
              
              {/* Username suggestions dropdown */}
              {showSuggestions && savedUsernames.length > 0 && (
                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-32 overflow-y-auto">
                  {savedUsernames
                    .filter(savedUsername => 
                      savedUsername.toLowerCase().includes(username.toLowerCase())
                    )
                    .map((savedUsername, index) => (
                      <div
                        key={index}
                        onClick={() => handleUsernameSelect(savedUsername)}
                        className="px-4 py-2 hover:bg-gray-100 cursor-pointer text-sm text-gray-700 flex items-center"
                      >
                        <User className="h-4 w-4 mr-2 text-gray-400" />
                        {savedUsername}
                      </div>
                    ))
                  }
                </div>
              )}
            </div>
          </div>

          <div className="mb-4">
            <label
              htmlFor="password"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Mật khẩu
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <LockIcon className="h-5 w-5 text-gray-400" />
              </div>
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value)
                  if (error) setError('') // Clear error when user starts typing
                }}
                className="pl-10 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="Nhập mật khẩu"
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center"
              >
                {showPassword ? (
                  <EyeOffIcon className="h-5 w-5 text-gray-400" />
                ) : (
                  <EyeIcon className="h-5 w-5 text-gray-400" />
                )}
              </button>
            </div>
            {/* Password strength indicator */}
            {password && (
              <div className="mt-2">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-gray-500">
                    Độ mạnh mật khẩu:
                  </span>
                  <span className="text-xs font-medium">
                    {passwordStrength < 2
                      ? 'Yếu'
                      : passwordStrength < 4
                        ? 'Trung bình'
                        : 'Mạnh'}
                  </span>
                </div>
                <div className="h-1.5 w-full bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${passwordStrength < 2 ? 'bg-red-500' : passwordStrength < 4 ? 'bg-yellow-500' : 'bg-green-500'}`}
                    style={{
                      width: `${(passwordStrength / 5) * 100}%`,
                    }}
                  ></div>
                </div>
              </div>
            )}
          </div>


          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center">
              <input
                id="remember-me"
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
              />
              <label
                htmlFor="remember-me"
                className="ml-2 block text-sm text-gray-700"
              >
                Ghi nhớ đăng nhập
              </label>
            </div>
            <div className="text-sm">
              <a
                href="#"
                className="font-medium text-indigo-600 hover:text-indigo-500"
                onClick={(e) => {
                  e.preventDefault()
                  toast.info(
                    'Vui lòng liên hệ quản trị viên để đặt lại mật khẩu',
                  )
                }}
              >
                Quên mật khẩu?
              </a>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className={`w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 ${isLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
          >
            {isLoading ? (
              <>
                <svg
                  className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                Đang đăng nhập...
              </>
            ) : (
              'Đăng Nhập'
            )}
          </button>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Chưa có tài khoản?{' '}
              <a
                href="#"
                className="font-medium text-indigo-600 hover:text-indigo-500"
                onClick={(e) => {
                  e.preventDefault()
                  toast.info(
                    'Vui lòng liên hệ quản trị viên để tạo tài khoản mới',
                  )
                }}
              >
                Liên hệ quản trị viên
              </a>
            </p>
          </div>

          <div className="mt-4 pt-4 border-t border-gray-200 text-xs text-gray-500">
            <p className="flex items-center justify-center">
              <ShieldIcon className="h-3 w-3 mr-1" />
              Thông tin đăng nhập được mã hóa và bảo vệ
            </p>
          </div>
        </form>
      </div>
    </div>
  )
}

export default LoginModal