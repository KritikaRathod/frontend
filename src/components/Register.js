import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';

const Register = () => {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState('patient');
  
  const { register, handleSubmit, formState: { errors }, watch } = useForm();
  const selectedRole = watch('role', 'patient');

  const onSubmit = async (data) => {
    const result = await registerUser(data);
    if (result.success) {
      toast.success('Registration successful!');
      navigate('/dashboard');
    } else {
      toast.error(result.error || 'Registration failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative py-12 px-4 sm:px-6 lg:px-8">
      {/* Decorative Blobs */}
      <div className="absolute top-1/4 right-1/4 w-80 h-80 bg-emerald-500 rounded-full mix-blend-multiply filter blur-[100px] opacity-20 animate-float delay-100"></div>
      <div className="absolute bottom-1/4 left-1/4 w-80 h-80 bg-teal-500 rounded-full mix-blend-multiply filter blur-[100px] opacity-20 animate-float delay-300"></div>

      <div className="max-w-md w-full z-10 animate-fade-in-up">
        <div className="text-center mb-8">
          <h2 className="text-4xl font-extrabold text-gradient tracking-tight">
            Join MediCare
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            Create an account to manage your appointments
          </p>
        </div>
        
        <div className="glass-card p-8 sm:p-10">
          <form className="space-y-5" onSubmit={handleSubmit(onSubmit)}>
            <div>
              <label htmlFor="name" className="label-text">Full Name</label>
              <input
                {...register('name', { required: 'Name is required' })}
                type="text"
                className="input-field"
                placeholder="Enter your full name"
              />
              {errors.name && <p className="text-rose-400 text-xs mt-1.5">{errors.name.message}</p>}
            </div>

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
                {...register('password', { 
                  required: 'Password is required',
                  minLength: {
                    value: 6,
                    message: 'Password must be at least 6 characters'
                  }
                })}
                type="password"
                className="input-field"
                placeholder="Create a strong password"
              />
              {errors.password && <p className="text-rose-400 text-xs mt-1.5">{errors.password.message}</p>}
            </div>

            <div>
              <label htmlFor="phone" className="label-text">Phone Number</label>
              <input
                {...register('phone', { required: 'Phone number is required' })}
                type="tel"
                className="input-field"
                placeholder="Enter your phone number"
              />
              {errors.phone && <p className="text-rose-400 text-xs mt-1.5">{errors.phone.message}</p>}
            </div>

            <div>
              <label htmlFor="role" className="label-text">Register As</label>
              <div className="relative">
                <select
                  {...register('role', { required: 'Role is required' })}
                  onChange={(e) => setRole(e.target.value)}
                  className="input-field appearance-none"
                >
                  <option value="patient" className="bg-slate-800 text-slate-100">Patient</option>
                  <option value="doctor" className="bg-slate-800 text-slate-100">Doctor</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-cyan-400">
                  <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                    <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/>
                  </svg>
                </div>
              </div>
            </div>

            {selectedRole === 'doctor' && (
              <div className="animate-fade-in-up">
                <label htmlFor="specialization" className="label-text">Specialization</label>
                <input
                  {...register('specialization', { required: selectedRole === 'doctor' ? 'Specialization is required' : false })}
                  type="text"
                  className="input-field"
                  placeholder="e.g. Cardiology, Pediatrics"
                />
                {errors.specialization && <p className="text-rose-400 text-xs mt-1.5">{errors.specialization.message}</p>}
              </div>
            )}

            <div className="pt-3">
              <button
                type="submit"
                className="w-full btn-primary"
              >
                Create Account
              </button>
            </div>
            
            <div className="text-center mt-4">
              <Link to="/login" className="text-sm font-medium text-emerald-400 hover:text-emerald-300 transition-colors">
                Already have an account? Sign in
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Register;