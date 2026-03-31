import React from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = async (data) => {
    const result = await login(data);
    if (result.success) {
      toast.success('Login successful!');
      navigate('/dashboard');
    } else {
      toast.error(result.error || 'Login failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative py-12 px-4 sm:px-6 lg:px-8">
      {/* Decorative Blobs */}
      <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-cyan-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-float"></div>
      <div className="absolute bottom-1/4 right-1/4 w-72 h-72 bg-indigo-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-float delay-200"></div>

      <div className="max-w-md w-full z-10 animate-fade-in-up">
        <div className="text-center mb-8">
          <h2 className="text-4xl font-extrabold text-gradient-primary tracking-tight">
            MediCare Portal
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            Secure access to your healthcare dashboard
          </p>
        </div>
        
        <div className="glass-card p-8 sm:p-10">
          <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
            <div>
              <label htmlFor="email" className="label-text">Email Address</label>
              <input
                {...register('email', { 
                  required: 'Email is required',
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: 'Invalid email address'
                  }
                })}
                type="email"
                className="input-field"
                placeholder="Enter your email"
              />
              {errors.email && <p className="text-rose-400 text-xs mt-1.5">{errors.email.message}</p>}
            </div>

            <div>
              <label htmlFor="password" className="label-text">Password</label>
              <input
                {...register('password', { required: 'Password is required' })}
                type="password"
                className="input-field"
                placeholder="Enter your password"
              />
              {errors.password && <p className="text-rose-400 text-xs mt-1.5">{errors.password.message}</p>}
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="w-full btn-primary"
              >
                Sign In
              </button>
            </div>
            
            <div className="text-center mt-4">
              <Link to="/register" className="text-sm font-medium text-cyan-400 hover:text-cyan-300 transition-colors">
                Don't have an account? Create one
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;