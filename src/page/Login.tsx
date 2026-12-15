import React, { useState } from 'react';
import { LuLeaf, LuMail, LuEye, LuEyeOff } from 'react-icons/lu';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router';
import { getCurrentUser, loginUser, selectCurrentUser, selectUserToken } from '../components/feature/auth/authSlice';
import Swal from 'sweetalert2';
import type { AppDispatch } from '../app/store';
import { resetProfileStatus } from '../components/feature/profiles/profileSlice';
import { resetCartStatus } from '../components/feature/carts/cartSlice';
import { resetOrderStatus } from '../components/feature/orders/orderSlice';
import { resetProductStatus } from '../components/feature/products/productSlice';

interface LoginFormData {
  email: string;
  password: string;
}

const Login: React.FC = () => {
  const [formData, setFormData] = useState<LoginFormData>({
    email: '',
    password: '',
  });

  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [isLoading, setisLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const userData = useSelector(selectUserToken);
  const user = useSelector(selectCurrentUser);

  console.log("Token: ", userData);
  console.log("Current User: ", user);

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
    if(!formData.email.includes("@")) {
      setError("Email invalid format.")
      return;
    }

    if(!formData.email) {
      setError("Email is required.")
      return;
    }

    if(!formData.password) {
      setError("Password is required.")
      return;
    }

    try {
      await dispatch(loginUser(formData)).unwrap();
      await dispatch(getCurrentUser()); // populate current user after login
      
      dispatch(resetProfileStatus())
      dispatch(resetCartStatus())
      dispatch(resetOrderStatus())
      dispatch(resetProductStatus())

      Swal.fire({
        title: "Successfully",
        text: "Your login is successfully!",
        icon: 'success',
        timer: 2000,
      })

      const timeOut = setTimeout(() => {
        navigate('/');
      }, 2000);

      // Clear form
      setFormData({email: "", password: ""})

      return () => clearTimeout(timeOut);

    } catch (error) {
      Swal.fire({
        title: "Login Failed",
        text: "Your login is not success!",
        icon: 'error',
        timer: 2000,
      })
      console.error('Authentication failed', error);
    } finally {
      setisLoading(false)
    }
  };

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
            Welcome back
          </h1>
          <p className="text-[13px] text-body mt-1.5">
            Sign in to view your bag, saved addresses, and orders.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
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
                placeholder="you@example.com"
                className="w-full rounded-lg border border-border bg-surface pl-10 pr-3.5 py-2.5 text-[13.5px] text-heading placeholder:text-placeholder transition-colors focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="password"
                className="block text-[12px] font-semibold text-heading"
              >
                Password
              </label>
              <button
                type="button"
                className="text-[11.5px] font-medium text-body hover:text-heading transition-colors cursor-pointer"
              >
                Forgot password?
              </button>
            </div>
            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                // required
                value={formData.password}
                onChange={handleOnChange}
                placeholder="Enter your password"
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
          
          {error && <p className="text-sm text-red-500 leading-relaxed">{error}</p>}

          <button
            type="submit"
            className="w-full rounded-lg bg-primary py-2.5 text-[13.5px] font-semibold text-white transition-colors hover:bg-primary-hover active:bg-primary-active mt-2 cursor-pointer"
          >
            {isLoading ? "Verify...." : "Sign in"}
          </button>
        </form>

        <div className="mt-7 pt-5 border-t border-divider text-center">
          <p className="text-[12.5px] text-body">
            New to Loom &amp; Field?{' '}
            <Link
              to="/register"
              className="font-semibold text-heading hover:underline cursor-pointer"
            >
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;