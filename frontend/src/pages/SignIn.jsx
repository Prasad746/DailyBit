import React from 'react'
import { useState } from 'react';
import { FaRegEye } from "react-icons/fa";
import { FaRegEyeSlash } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";
import { useNavigate } from 'react-router-dom';
import axios from '../utils/axiosInstance'
import { serverUrl } from '../utils/csrfClient';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { auth } from '../../firebase';
import { ClipLoader } from 'react-spinners';
import { useDispatch } from 'react-redux';
import { setUserData } from '../redux/userSlice';
import BrandLogo from '../components/BrandLogo';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function SignIn() {
    const bgColor = "#fff9f6";
    const borderColor = "#ddd";
    const [showPassword, setShowPassword] = useState(false)
    const navigate=useNavigate()
    const [email,setEmail]=useState("")
    const [password,setPassword]=useState("")
    const [fieldErrors,setFieldErrors]=useState({ email: "", password: "", mobile: "" })
    const [formError,setFormError]=useState("")
    const [loading,setLoading]=useState(false)
    const [pendingGoogleToken,setPendingGoogleToken]=useState("")
    const [googleMobile,setGoogleMobile]=useState("")
    const dispatch=useDispatch()

    const clearError = (field) => {
        setFieldErrors(prev => prev[field] ? { ...prev, [field]: "" } : prev)
        if (formError) {
            setFormError("")
        }
    }

    const handleEmailChange = (event) => {
        setEmail(event.target.value)
        clearError("email")
    }

    const handlePasswordChange = (event) => {
        setPassword(event.target.value)
        clearError("password")
    }

    const handleMobileChange = (event) => {
        setGoogleMobile(event.target.value)
        clearError("mobile")
    }

    const applySignInError = (error) => {
        const status = error?.response?.status
        const message = error?.response?.data?.message || ""
        const emailIssue = /email/i.test(message)
        const passwordIssue = /password/i.test(message)

        if (status === 400 && /invalid email or password/i.test(message)) {
            setFormError("Incorrect email or password. Please try again.")
            return
        }
        if (status === 400 && emailIssue && passwordIssue) {
            setFieldErrors(prev => ({
                ...prev,
                email: "Enter a valid email address.",
                password: "Enter your password."
            }))
            return
        }
        if (status === 400 && emailIssue) {
            setFieldErrors(prev => ({ ...prev, email: "Enter a valid email address." }))
            return
        }
        if (status === 400 && passwordIssue) {
            setFieldErrors(prev => ({ ...prev, password: "Enter your password." }))
            return
        }
        if (status === 429) {
            setFormError("Too many sign-in attempts. Please try again shortly.")
            return
        }
        if (status === 403) {
            setFormError("Your session expired. Refresh the page and try again.")
            return
        }
        if (!error?.response) {
            setFormError("Could not reach DailyBit. Check your connection and try again.")
            return
        }
        if (status === 400) {
            setFormError("Please check your details and try again.")
            return
        }
        setFormError("Sign in failed. Please try again.")
    }

    const handleSignIn=async () => {
        const nextErrors = { email: "", password: "" }
        if (!email.trim()) {
            nextErrors.email = "Email is required."
        } else if (!EMAIL_PATTERN.test(email.trim())) {
            nextErrors.email = "Enter a valid email address."
        }
        if (!password) {
            nextErrors.password = "Password is required."
        }
        setFieldErrors(prev => ({ ...prev, ...nextErrors }))
        setFormError("")
        if (nextErrors.email || nextErrors.password) {
            return
        }
        setLoading(true)
        try {
            const result=await axios.post(`${serverUrl}/api/auth/signin`,{
                email,password
            },{withCredentials:true})
           window.__VINGO_CSRF_TOKEN = result.data.csrfToken
           dispatch(setUserData(result.data.user))
            setLoading(false)
        } catch (error) {
           applySignInError(error)
           setLoading(false)
        }
     }
     const handleGoogleAuth=async () => {
         if(pendingGoogleToken){
             const mobile = googleMobile.trim()
             if(mobile.length<10 || mobile.length>15){
                 setFieldErrors(prev => ({ ...prev, mobile: "Enter a mobile number between 10 and 15 digits." }))
                 return
             }
         }
         setFormError("")
       let idToken=pendingGoogleToken
       try {
           if(!idToken){
           const provider=new GoogleAuthProvider()
           const result=await signInWithPopup(auth,provider)
           idToken=await result.user.getIdToken()
           }
         const payload={firebaseToken: idToken}
         if(pendingGoogleToken && googleMobile){
           payload.mobile=googleMobile.trim()
         }
         const {data}=await axios.post(`${serverUrl}/api/auth/google-auth`,payload,{withCredentials:true})
         window.__VINGO_CSRF_TOKEN = data.csrfToken
         dispatch(setUserData(data.user))
         setPendingGoogleToken("")
         setGoogleMobile("")
         setFieldErrors(prev => ({ ...prev, mobile: "" }))
         setFormError("")
       } catch (error) {
         const data=error?.response?.data
         if(data?.needsMobile){
           setPendingGoogleToken(idToken)
           setFieldErrors(prev => ({ ...prev, mobile: "Enter a valid mobile number to finish signing up with Google." }))
           return
         }
         const message = data?.message || error?.response?.data?.message
         if(error?.code === "auth/popup-closed-by-user"){
           setFormError("Google sign-in was cancelled.")
           return
         }
         if(error?.response?.status === 409 && /already/i.test(message || "")){
           setFormError("This Google account is already registered. Sign in with your email and password.")
           return
         }
         if(!error?.response){
           setFormError("Could not reach DailyBit. Check your connection and try again.")
           return
         }
         setFormError("Google sign-in failed. Please try again.")
       }
          }
    return (
        <div className='min-h-screen w-full flex items-center justify-center p-4' style={{ backgroundColor: bgColor }}>
            <div className={`bg-white rounded-xl shadow-lg w-full max-w-md p-8 border-[1px] `} style={{
                border: `1px solid ${borderColor}`
            }}>
                <h1 className='mb-2'><BrandLogo size='lg' /></h1>
                <p className='text-gray-600 mb-8'> Sign in to your DailyBit account and get delicious food delivered to your door
                </p>

              
                {/* email */}

                <div className='mb-4'>
                    <label htmlFor="email" className='block text-gray-700 font-medium mb-1'>Email</label>
                    <input id="email" type="email" autoComplete="email" aria-invalid={fieldErrors.email ? 'true' : 'false'} aria-describedby={fieldErrors.email ? 'email-error' : undefined} className='w-full border rounded-lg px-3 py-2 focus:outline-none ' placeholder='Enter your Email' style={{ border: `1px solid ${fieldErrors.email ? '#ef4444' : borderColor}` }} onChange={handleEmailChange} value={email} required/>
                    {fieldErrors.email && <p id='email-error' role='alert' className='text-red-500 text-sm mt-1'>{fieldErrors.email}</p>}
                </div>
                {/* password*/}

                <div className='mb-4'>
                    <label htmlFor="password" className='block text-gray-700 font-medium mb-1'>Password</label>
                    <div className='relative'>
                        <input id="password" type={`${showPassword ? "text" : "password"}`} autoComplete="current-password" aria-invalid={fieldErrors.password ? 'true' : 'false'} aria-describedby={fieldErrors.password ? 'password-error' : undefined} className='w-full border rounded-lg px-3 py-2 focus:outline-none pr-10' placeholder='Enter your password' style={{ border: `1px solid ${fieldErrors.password ? '#ef4444' : borderColor}` }} onChange={handlePasswordChange} value={password} required/>

                        <button type='button' aria-label={showPassword ? 'Hide password' : 'Show password'} className='absolute right-3 cursor-pointer top-[14px] text-gray-500' onClick={() => setShowPassword(prev => !prev)}>{!showPassword ? <FaRegEye /> : <FaRegEyeSlash />}</button>
                    </div>
                    {fieldErrors.password && <p id='password-error' role='alert' className='text-red-500 text-sm mt-1'>{fieldErrors.password}</p>}
                </div>
                <div className='text-right mb-4 cursor-pointer text-[#ff4d2d] font-medium' onClick={()=>navigate("/forgot-password")}>
                  Forgot Password
                </div>
              
            {formError && <p role='alert' className='text-red-500 text-sm text-center mb-4'>{formError}</p>}

            <button className={`w-full font-semibold py-2 rounded-lg transition duration-200 bg-[#ff4d2d] text-white hover:bg-[#e64323] cursor-pointer`} onClick={handleSignIn} disabled={loading}>
                {loading?<ClipLoader size={20} color='white'/>:"Sign In"}
            </button>

      {pendingGoogleToken && (
        <div className='mb-4'>
          <label htmlFor="googleMobile" className='block text-gray-700 font-medium mb-1'>Mobile Number</label>
          <input id="googleMobile" type="tel" autoComplete="tel" aria-invalid={fieldErrors.mobile ? 'true' : 'false'} aria-describedby={fieldErrors.mobile ? 'mobile-error' : undefined} className='w-full border rounded-lg px-3 py-2 focus:outline-none ' placeholder='Enter your Mobile Number' style={{ border: `1px solid ${fieldErrors.mobile ? '#ef4444' : borderColor}` }} onChange={handleMobileChange} value={googleMobile}/>
          {fieldErrors.mobile && <p id='mobile-error' role='alert' className='text-red-500 text-sm mt-1'>{fieldErrors.mobile}</p>}
          <p className='text-xs text-gray-500 mt-2'>Required to finish Google sign up. Then press the Google button again.</p>
        </div>
      )}

            <button className='w-full mt-4 flex items-center justify-center gap-2 border rounded-lg px-4 py-2 transition cursor-pointer duration-200 border-gray-400 hover:bg-gray-100' onClick={handleGoogleAuth}>
<FcGoogle size={20}/>
<span>Sign In with Google</span>
            </button>
            <p className='text-center mt-6 cursor-pointer' onClick={()=>navigate("/signup")}>Want to create a new account ?  <span className='text-[#ff4d2d]'>Sign Up</span></p>
            </div>
        </div>
    )
}

export default SignIn
