import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { appointmentService, authService } from '../services/api';
import { toast } from 'react-toastify';
import { format } from 'date-fns';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [showBookModal, setShowBookModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [bookingData, setBookingData] = useState({
    doctorId: '',
    date: '',
    timeSlot: '',
    reason: '',
    notes: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [appointmentsRes, doctorsRes, patientsRes] = await Promise.all([
        appointmentService.getAppointments(),
        authService.getDoctors(),
        authService.getPatients()
      ]);
      
      setAppointments(appointmentsRes.data);
      setDoctors(doctorsRes.data);
      setPatients(patientsRes.data);
    } catch (error) {
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const handleBookAppointment = async (e) => {
    e.preventDefault();
    try {
      await appointmentService.bookAppointment(bookingData);
      toast.success('Appointment booked successfully');
      setShowBookModal(false);
      fetchData();
      setBookingData({
        doctorId: '',
        date: '',
        timeSlot: '',
        reason: '',
        notes: ''
      });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to book appointment');
    }
  };

  const handleCancelAppointment = async (id) => {
    if (window.confirm('Are you sure you want to cancel this appointment?')) {
      try {
        await appointmentService.cancelAppointment(id);
        toast.success('Appointment cancelled');
        fetchData();
      } catch (error) {
        toast.error('Failed to cancel appointment');
      }
    }
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      await appointmentService.updateStatus(id, status);
      toast.success('Appointment status updated');
      fetchData();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const timeSlots = [
    '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
    '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM', '04:30 PM'
  ];

  const getStatusColor = (status) => {
    switch(status) {
      case 'scheduled': return 'bg-amber-500/10 text-amber-400 border border-amber-500/20';
      case 'completed': return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
      case 'cancelled': return 'bg-rose-500/10 text-rose-400 border border-rose-500/20';
      default: return 'bg-slate-500/10 text-slate-400 border border-slate-500/20';
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen relative">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-cyan-400 z-10"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Decorative Blobs */}
      <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-cyan-600 rounded-full mix-blend-multiply filter blur-[120px] opacity-20 animate-float pointer-events-none"></div>
      <div className="absolute bottom-1/4 left-1/4 w-[400px] h-[400px] bg-indigo-600 rounded-full mix-blend-multiply filter blur-[120px] opacity-20 animate-float delay-300 pointer-events-none"></div>

      <nav className="glass-panel sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-20">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-gradient-primary tracking-tight">MediCare Portal</h1>
            </div>
            <div className="flex items-center space-x-6">
              <div className="hidden sm:block text-slate-300">
                <span className="text-slate-400">Welcome,</span>
                <span className="font-semibold text-slate-100 ml-1">{user?.name}</span>
                <span className="ml-2 px-2 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-xs font-medium text-cyan-400 uppercase tracking-wider">{user?.role}</span>
              </div>
              <button
                onClick={logout}
                className="btn-secondary text-sm"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto py-8 sm:px-6 lg:px-8 relative z-10 animate-fade-in-up">
        {/* Stats Cards */}
        <div className="px-4 pb-8 sm:px-0">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            <div className="glass-card hover:-translate-y-1 transition-transform duration-300">
              <div className="px-6 py-6 sm:p-8">
                <dt className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Total Appointments</dt>
                <dd className="mt-2 text-4xl font-extrabold text-white">{appointments.length}</dd>
                <div className="mt-4 w-12 h-1 bg-cyan-500 rounded-full opacity-50"></div>
              </div>
            </div>
            
            <div className="glass-card hover:-translate-y-1 transition-transform duration-300">
              <div className="px-6 py-6 sm:p-8">
                <dt className="text-sm font-semibold text-slate-400 uppercase tracking-wider">
                  {user?.role === 'doctor' ? 'Total Patients' : 'Available Doctors'}
                </dt>
                <dd className="mt-2 text-4xl font-extrabold text-white">
                  {user?.role === 'doctor' ? patients.length : doctors.length}
                </dd>
                <div className="mt-4 w-12 h-1 bg-indigo-500 rounded-full opacity-50"></div>
              </div>
            </div>
            
            <div className="glass-card hover:-translate-y-1 transition-transform duration-300">
              <div className="px-6 py-6 sm:p-8">
                <dt className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Upcoming Appointments</dt>
                <dd className="mt-2 text-4xl font-extrabold text-white">
                  {appointments.filter(apt => apt.status === 'scheduled').length}
                </dd>
                <div className="mt-4 w-12 h-1 bg-emerald-500 rounded-full opacity-50"></div>
              </div>
            </div>
          </div>
        </div>

        <div className="px-4 py-4 sm:px-0 flex justify-between items-end">
          <h2 className="text-2xl font-bold text-white tracking-tight">Your Appointments</h2>
          {user?.role === 'patient' && (
            <button
              onClick={() => setShowBookModal(true)}
              className="btn-primary"
            >
              + Book New Visit
            </button>
          )}
        </div>

        {/* Appointments List */}
        <div className="px-4 pb-8 sm:px-0">
          <div className="glass-card overflow-hidden">
            {appointments.length === 0 ? (
              <div className="px-6 py-12 text-center">
                <svg className="mx-auto h-12 w-12 text-slate-500 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <p className="text-slate-400 text-lg">No appointments scheduled yet</p>
                {user?.role === 'patient' && (
                  <button onClick={() => setShowBookModal(true)} className="mt-4 text-cyan-400 hover:text-cyan-300 font-medium">
                    Book your first visit -&gt;
                  </button>
                )}
              </div>
            ) : (
              <ul className="divide-y divide-slate-700/50">
                {appointments.map((appointment) => (
                  <li key={appointment._id} className="p-6 transition-colors hover:bg-slate-800/30">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between">
                      <div className="flex-1 w-full min-w-0">
                        <div className="flex items-center justify-between mb-2">
                          <p className="text-lg font-semibold text-cyan-400 truncate">
                            {user?.role === 'doctor' 
                              ? `Patient: ${appointment.patient?.name}`
                              : `Dr. ${appointment.doctor?.name} (${appointment.doctor?.specialization})`
                            }
                          </p>
                          <div className="ml-2 flex-shrink-0 flex">
                            <p className={`px-3 py-1 inline-flex text-xs leading-5 font-bold rounded-full ${getStatusColor(appointment.status)}`}>
                              {appointment.status.toUpperCase()}
                            </p>
                          </div>
                        </div>
                        
                        <div className="mt-2 sm:flex sm:flex-wrap gap-4 text-sm text-slate-300">
                          <div className="flex items-center">
                            <svg className="flex-shrink-0 mr-1.5 h-5 w-5 text-slate-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                              <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                            </svg>
                            {format(new Date(appointment.date), 'MMMM dd, yyyy')}
                          </div>
                          <div className="flex items-center mt-2 sm:mt-0">
                            <svg className="flex-shrink-0 mr-1.5 h-5 w-5 text-slate-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                            </svg>
                            {appointment.timeSlot}
                          </div>
                          <div className="flex items-center mt-2 sm:mt-0">
                            <svg className="flex-shrink-0 mr-1.5 h-5 w-5 text-slate-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-3a1 1 0 00-.867.5 1 1 0 11-1.731-1A3 3 0 0113 8a3.001 3.001 0 01-2 2.83V11a1 1 0 11-2 0v-1a1 1 0 011-1 1 1 0 100-2zm0 8a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                            </svg>
                            {appointment.reason}
                          </div>
                        </div>
                        
                        {appointment.notes && (
                          <div className="mt-3 p-3 bg-slate-900/50 rounded-lg border border-slate-700/50">
                            <p className="text-sm text-slate-400">
                              <span className="font-semibold text-slate-300">Notes:</span> {appointment.notes}
                            </p>
                          </div>
                        )}
                      </div>
                      
                      {/* Action Buttons */}
                      <div className="mt-4 sm:mt-0 sm:ml-6 flex-shrink-0 flex gap-3">
                        {appointment.status === 'scheduled' && (
                          <>
                            <button
                              onClick={() => handleCancelAppointment(appointment._id)}
                              className="btn-danger"
                            >
                              Cancel
                            </button>
                            {user?.role === 'doctor' && (
                              <button
                                onClick={() => handleUpdateStatus(appointment._id, 'completed')}
                                className="btn-success"
                              >
                                Mark Completed
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Available Doctors List (for patients) */}
        {user?.role === 'patient' && doctors.length > 0 && (
          <div className="px-4 pb-8 sm:px-0">
            <h2 className="text-2xl font-bold text-white tracking-tight mb-4 mt-4">Available Doctors</h2>
            <div className="glass-card overflow-hidden">
              <ul className="divide-y divide-slate-700/50">
                {doctors.map((doctor) => (
                  <li key={doctor._id} className="p-6 transition-colors hover:bg-slate-800/30">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <p className="text-lg font-semibold text-indigo-400">Dr. {doctor.name}</p>
                        <div className="mt-1 flex flex-col sm:flex-row sm:gap-4 text-sm text-slate-400">
                          <p><span className="text-slate-500">Specialization:</span> <span className="text-slate-300">{doctor.specialization}</span></p>
                          <p><span className="text-slate-500">Phone:</span> <span className="text-slate-300">{doctor.phone}</span></p>
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          setBookingData({...bookingData, doctorId: doctor._id});
                          setShowBookModal(true);
                        }}
                        className="btn-secondary ml-4 whitespace-nowrap"
                      >
                        Book Appointment
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </main>

      {/* Book Appointment Modal */}
      {showBookModal && (
        <div className="fixed z-50 inset-0 overflow-y-auto">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            {/* Overlay */}
            <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm transition-opacity" onClick={() => setShowBookModal(false)} aria-hidden="true"></div>

            <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

            <div className="inline-block align-bottom glass-card border border-slate-600/50 text-left overflow-hidden transform transition-all sm:my-8 sm:align-middle sm:max-w-xl sm:w-full animate-fade-in-up">
              <form onSubmit={handleBookAppointment}>
                <div className="px-6 pt-8 pb-6">
                  <h3 className="text-2xl font-bold text-white mb-6 tracking-tight">
                    Schedule Visit
                  </h3>
                  
                  <div className="space-y-5">
                    <div>
                      <label className="label-text">Select Doctor</label>
                      <select
                        required
                        value={bookingData.doctorId}
                        onChange={(e) => setBookingData({...bookingData, doctorId: e.target.value})}
                        className="input-field"
                      >
                        <option value="" className="bg-slate-800 text-slate-400">Choose a doctor</option>
                        {doctors.map(doctor => (
                          <option key={doctor._id} value={doctor._id} className="bg-slate-800 text-slate-100">
                            Dr. {doctor.name} - {doctor.specialization}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label className="label-text">Date</label>
                        <input
                          type="date"
                          required
                          min={new Date().toISOString().split('T')[0]}
                          value={bookingData.date}
                          onChange={(e) => setBookingData({...bookingData, date: e.target.value})}
                          className="input-field"
                          style={{ colorScheme: 'dark' }}
                        />
                      </div>

                      <div>
                        <label className="label-text">Time Slot</label>
                        <select
                          required
                          value={bookingData.timeSlot}
                          onChange={(e) => setBookingData({...bookingData, timeSlot: e.target.value})}
                          className="input-field"
                        >
                          <option value="" className="bg-slate-800 text-slate-400">Select time</option>
                          {timeSlots.map(slot => (
                            <option key={slot} value={slot} className="bg-slate-800 text-slate-100">{slot}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="label-text">Reason for Visit</label>
                      <input
                        type="text"
                        required
                        value={bookingData.reason}
                        onChange={(e) => setBookingData({...bookingData, reason: e.target.value})}
                        className="input-field"
                        placeholder="e.g., Checkup, Consultation"
                      />
                    </div>

                    <div>
                      <label className="label-text">Additional Notes (Optional)</label>
                      <textarea
                        value={bookingData.notes}
                        onChange={(e) => setBookingData({...bookingData, notes: e.target.value})}
                        rows="3"
                        className="input-field resize-none"
                        placeholder="Any additional information..."
                      />
                    </div>
                  </div>
                </div>
                
                <div className="px-6 py-4 bg-slate-800/50 border-t border-slate-700/50 sm:flex sm:flex-row-reverse rounded-b-2xl">
                  <button
                    type="submit"
                    className="w-full sm:w-auto sm:ml-3 btn-primary mb-3 sm:mb-0"
                  >
                    Confirm Booking
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowBookModal(false)}
                    className="w-full sm:w-auto btn-secondary"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;