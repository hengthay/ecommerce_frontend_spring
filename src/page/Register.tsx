import React, { useState } from 'react';
import { LuLeaf, LuUser, LuMail, LuEye, LuEyeOff } from 'react-icons/lu';
import { useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router';
import Swal from 'sweetalert2';
import { registerUser } from '../components/feature/auth/authSlice';
import type { AppDispatch } from '../app/store';

interface RegisterFormData {
  email: string;
  username: string;
  password: string;
  confirmPassword?: string;
}

const Register: React.FC = () => {
  const [formData, setFormData] = useState<RegisterFormData>({
    email: '',
    username: '',
    password: '',
    confirmPassword: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setisLoading] = useState<boolean>(false);
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();


  const handleOnChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

    const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setisLoading(true)

    if(!formData.username) {
      setError("Username is required.")
      return;
    }
    if(!formData.email.includes("@")) {
      setError("Email invalid format.")
      return;
    }
    if(!formData.email) {
      setError("Email is required.")
      return;
    }
    if(formData.password.length < 8) {
      setError("Password must be atleast 8 characters.")
      return;
    }

    if(formData.password !== formData.confirmPassword) {
      setError("Password is not matching.")
      return;
    }

    if(!formData.password) {
      setError("Password is required.")
      return;
    }

    try {
      const payload = {
        username: formData.username.trim(),
        email: formData.email.trim(),
        password: formData.password
      };

      await dispatch(registerUser(payload)).unwrap();
      
      Swal.fire({
        title: "Successfully",
        text: "Register is successfully!",
        icon: 'success',
        timer: 2000,
      })

      const timeOut = setTimeout(() => {
        navigate('/');
      }, 2000);

      // Clear form
      setFormData({username: "", email: "", password: "", confirmPassword: ""})

      return () => clearTimeout(timeOut);

    } catch (error) {
      Swal.fire({
        title: "Register Failed",
        text: "Failed to register user",
        icon: 'error',
        timer: 2000,
      })
      console.error('Authentication failed', error);
    } finally {
      setisLoading(false)
    }
  };

  console.log("FormData - ", formData)

  return (
    <div className="min-h-screen w-full bg-canvas flex items-center justify-center p-4 font-sans text-heading">
      <div className="w-full max-w-110 bg-surface rounded-2xl border border-border-soft shadow-[0_2px_12px_rgba(0,0,0,0.03)] px-8 py-10 sm:px-10">
        <div className="flex flex-col items-center text-center mb-8">
          <div className="flex items-center gap-2 mb-5">
            <LuLeaf className="w-4 h-4 text-primary stroke-[2.2]" />
            <span className="font-serif text-[17px] font-medium tracking-tight text-heading">
              Loom &amp; Field
            </span>
          </div>

          <h1 className="font-serif text-[28px] font-bold tracking-tight text-heading leading-tight">
            Create account
          </h1>
          <p className="text-[13px] text-body mt-1.5 max-w-75 leading-relaxed">
            Register to save shipping addresses, check out faster, and track orders.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="username"
              className="block text-[12px] font-semibold text-heading mb-1.5"
            >
              Username
            </label>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-muted">
                <LuUser className="w-4 h-4 stroke-[1.8]" />
              </div>
              <input
                id="username"
                name="username"
                type="text"
                required
                value={formData.username}
                onChange={handleOnChange}
                placeholder="claire_bennett"
                className="w-full rounded-lg border border-border bg-surface pl-10 pr-3.5 py-2.5 text-[13.5px] text-heading placeholder:text-placeholder transition-colors focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="email"
              className="block text-[12px] font-semibold text-heading mb-1.5"
            >
              Email
            </label>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-muted">
                <LuMail className="w-4 h-4 stroke-[1.8]" />
              </div>
              <input
                id="email"
                name="email"
                type="email"
                required
                value={formData.email}
                onChange={handleOnChange}
                placeholder="claire@ateliermail.com"
                className="w-full rounded-lg border border-border bg-surface pl-10 pr-3.5 py-2.5 text-[13.5px] text-heading placeholder:text-placeholder transition-colors focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-[12px] font-semibold text-heading mb-1.5"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={8}
                value={formData.password}
                onChange={handleOnChange}
                placeholder="At least 8 characters"
                className="w-full rounded-lg border border-border bg-surface pl-3.5 pr-10 py-2.5 text-[13.5px] text-heading placeholder:text-placeholder transition-colors focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-muted hover:text-heading transition-colors cursor-pointer"
              >
                {showPassword ? (
                  <LuEyeOff className="w-4 h-4 stroke-[1.8]" />
                ) : (
                  <LuEye className="w-4 h-4 stroke-[1.8]" />
                )}
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="confirm-password"
              className="block text-[12px] font-semibold text-heading mb-1.5"
            >
              Confirm password
            </label>
            <input
              id="confirm-password"
              name="confirmPassword"
              type={showPassword ? 'text' : 'password'}
              // required
              value={formData.confirmPassword}
              onChange={handleOnChange}
              placeholder="Re-enter password"
              className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-[13.5px] text-heading placeholder:text-placeholder transition-colors focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          {error && (
            <p className="text-[12px] text-red-600 font-medium">{error}</p>
          )}

          <button
            type="submit"
            className="w-full rounded-lg bg-primary py-2.5 text-[13.5px] font-semibold text-white transition-colors hover:bg-primary-hover active:bg-primary-active mt-2 cursor-pointer"
          >
            {isLoading ? "Creating...." : "Create Account"}
          </button>
        </form>

        <div className="mt-7 pt-5 border-t border-divider text-center">
          <p className="text-[12.5px] text-body">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-semibold text-heading hover:underline cursor-pointer"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;