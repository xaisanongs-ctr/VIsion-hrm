import React, { useState, useEffect } from 'react';
import { GlassCard } from '../UI/Cards'; 
import { PrimaryButton, TabButton } from '../UI/Buttons';
import { showSwal } from '../../utils/swal';

const EmployeeLeaveRequest = ({ user, setPendingLeave }) => {
    const [activeLeaveTab, setActiveLeaveTab] = useState('request');
    const [leaveType, setLeaveType] = useState('Personal Leave');
    const [title, setTitle] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [reason, setReason] = useState('');
    const [medicalCertificate, setMedicalCertificate] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [searchKeyword, setSearchKeyword] = useState('');

    // Sample leave history data
    const [leaveHistory, setLeaveHistory] = useState([
        {
            id: 1,
            title: 'Family Vacation',
            type: 'Annual Leave',
            startDate: '2024-01-15',
            endDate: '2024-01-17',
            days: 3,
            reason: 'Working ke Bali',
            status: 'Approved'
        },
        {
            id: 2,
            title: 'Flu sick Permission',
            type: 'Personal Leave',
            startDate: '2024-02-10',
            endDate: '2024-02-10',
            days: 1,
            reason: 'Flu and high fever',
            status: 'Approved'
        },
        {
            id: 3,
            title: 'Personal business Travel',
            type: 'Personal Leave',
            startDate: '2024-03-20',
            endDate: '2024-03-25',
            days: 6,
            reason: 'Personal business trips out of town',
            status: 'Pending'
        }
    ]);

    const calculateDays = (start, end) => {
        if (!start || !end) return 0;
        const startDay = new Date(start);
        const endDay = new Date(end);
        
        if (startDay > endDay) return 0;

        let totalDays = 0;
        let currentDate = new Date(startDay);

        while (currentDate <= endDay) {
            // Skip weekends (optional)
            const dayOfWeek = currentDate.getDay();
            if (dayOfWeek !== 0 && dayOfWeek !== 6) { // 0 = Sunday, 6 = Saturday
                totalDays++;
            }
            currentDate.setDate(currentDate.getDate() + 1);
        }
        return totalDays;
    };

    const daysRequested = calculateDays(startDate, endDate);
    const pendingRequests = leaveHistory.filter(leave => leave.status === 'Pending').length;

    const handleFileChange = (e) => {
        setMedicalCertificate(e.target.files[0]);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setIsSubmitting(true);

        // Validasi untuk izin sakit
        if (leaveType === 'Sick Leave' && medicalCertificate > user.perbalance) {
            showSwal('Gagal', 'Untuk Izin Sakit, surat dokter wajib diunggah.', 'error');
            setIsSubmitting(false);
            return;
        }

        // Validasi Annual Leave
        if (leaveType === 'Annual Leave' && daysRequested > user.cutiBalance) {
             showSwal('Gagal', `Jatah cuti Anda tersisa ${user.cutiBalance} hari. Tidak cukup untuk ${daysRequested} hari.`, 'error');
             setIsSubmitting(false);
             return;
        }

        const newRequestId = Date.now();

        const newRequest = {
            id: newRequestId,
            employeeId: user.id,
            employeeName: user.name,
            title: title,
            type: leaveType,
            startDate: startDate,
            endDate: endDate,
            days: daysRequested,
            reason: reason,
            status: 'Pending',
            medicalCertificate: medicalCertificate ? { 
                name: medicalCertificate.name, 
                type: medicalCertificate.type 
            } : null,
            requestedAt: new Date().toISOString().split('T')[0],
            division: user.division
        };

        // Add to pending leave (global state)
        setPendingLeave(prev => [...prev, newRequest]);
        
        // Add to local history
        setLeaveHistory(prev => [newRequest, ...prev]);
        
        // Reset form
        setTitle('');
        setStartDate('');
        setEndDate('');
        setReason('');
        setMedicalCertificate(null);
        setIsSubmitting(false);

        showSwal(
            'Pengajuan Terkirim!',
            `Permintaan ${leaveType} (${daysRequested} hari) telah dikirim untuk persetujuan Manajer.`,
            'success'
        );
    };

    // Filter leave history based on search
    const filteredLeaveHistory = leaveHistory.filter(leave => 
        leave.title.toLowerCase().includes(searchKeyword.toLowerCase()) ||
        leave.reason.toLowerCase().includes(searchKeyword.toLowerCase()) ||
        leave.type.toLowerCase().includes(searchKeyword.toLowerCase())
    );

    return (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mt-6">
            <div className="flex justify-between items-center mb-6 pb-4 border-b border-gray-100">
                <h2 className="text-xl font-semibold text-gray-800 flex items-center">
                    <i className="fas fa-calendar-alt mr-3 text-[#708993]"></i> Request Leave
                </h2>
            </div>

            {/* Leave Balance Info */}
            <div className="mb-6 p-4 bg-gray-50 border border-gray-200 rounded-lg">
                <div className="flex justify-between items-center">
                    <div className="text-center flex-1">
                        <p className="text-xs text-gray-500 font-medium mb-1">Remaining Annual Leave</p>
                        <p className="text-2xl font-bold text-[#708993]">{user.cutiBalance} <span className="text-sm font-normal text-gray-600">Days</span></p>
                    </div>
                    <div className="h-8 border-r border-gray-300"></div>
                    <div className="text-center flex-1">
                        <p className="text-xs text-gray-500 font-medium mb-1">Pending Request</p>
                        <p className="text-2xl font-bold text-amber-600">{pendingRequests} <span className="text-sm font-normal text-gray-600">submission</span></p>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-gray-200 mb-6">
                <TabButton
                    active={activeLeaveTab === 'request'}
                    onClick={() => setActiveLeaveTab('request')}
                    className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${
                        activeLeaveTab === 'request' 
                            ? 'border-[#708993] text-[#708993]' 
                            : 'border-transparent text-gray-500 hover:text-gray-700 border-none focus:outline-none'
                    }`}
                >
                    Apply for leave
                </TabButton>
                <TabButton
                    active={activeLeaveTab === 'history'}
                    onClick={() => setActiveLeaveTab('history')}
                    className={`px-4 py-2 font-medium text-sm border-b-2${
                        activeLeaveTab === 'history' 
                            ? 'border-[#708993] text-[#708993]' 
                            : 'border-transparent text-gray-500 hover:text-gray-700 border-none focus:outline-none'
                    }`}
                >
                    Leave History
                </TabButton>
            </div>

            {/* Request Form */}
            {activeLeaveTab === 'request' && (
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="leaveType" className="block text-sm font-medium text-gray-700 mb-2">
                                Leave Type
                            </label>
                            <select
                                id="leaveType"
                                value={leaveType}
                                onChange={(e) => {
                                    setLeaveType(e.target.value);
                                    setMedicalCertificate(null);
                                }}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:border-[#708993] focus:ring-2 focus:ring-[#708993]/20 bg-white text-black"
                                required
                            >
                                <option value="Personal leave">Personal Leave </option>
                                <option value="Annual Leave">Annual Leave</option>
                                <option value="Sick Leave">Sick Leave</option>
                            </select>
                        </div>

                        <div>
                            <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                            Submission Title   
                            </label>
                            <input
                                type="text"
                                id="title"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:border-[#708993] focus:ring-2 focus:ring-[#708993]/20 bg-white text-black"
                                placeholder="Examples: Family Vacation, Sick Leave, etc."
                                required
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="startDate" className="block text-sm font-medium text-gray-700 mb-2">
                                Start Date
                            </label>
                            <input
                                type="date"
                                id="startDate"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:border-[#708993] focus:ring-2 focus:ring-[#708993]/20 bg-white text-black"
                                required
                            />
                        </div>
                        <div>
                            <label htmlFor="endDate" className="block text-sm font-medium text-gray-700 mb-2">
                                End Date
                            </label>
                            <input
                                type="date"
                                id="endDate"
                                value={endDate}
                                min={startDate}
                                onChange={(e) => setEndDate(e.target.value)}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:border-[#708993] focus:ring-2 focus:ring-[#708993]/20 bg-white text-black"
                                required
                            />
                        </div>
                    </div>

                    {/* Days Calculation */}
                    <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg">
                        <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-600">Total Days Requested:</span>
                            <span className="font-bold text-[#708993] text-lg">{daysRequested} Days</span>
                        </div>
                        {leaveType === 'Annual Leave' && (
                            <div className="flex justify-between items-center mt-2 pt-2 border-t border-gray-200">
                                <span className="text-sm text-gray-600">Remaining after submission:</span>
                                <span className={`font-bold text-lg ${
                                    user.cutiBalance - daysRequested >= 0 ? 'text-green-600' : 'text-red-600'
                                }`}>
                                    {user.cutiBalance - daysRequested} Days
                                </span>
                            </div>
                        )}
                    </div>
                    
                    {/* Reason */}
                    <div>
                        <label htmlFor="reason" className="block text-sm font-medium text-gray-700 mb-2">
                            Reason for Submission
                        </label>
                        <textarea
                            id="reason"
                            rows="3"
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:border-[#708993] focus:ring-2 focus:ring-[#708993]/20 bg-white text-black"
                            placeholder="Explain the reasons for applying for leave / permission in detial..."
                            required
                        ></textarea>
                    </div>

                    {/* Medical Certificate (for Sick leave) */}
                    {leaveType === 'Sick Leave' && (
                        <div className="p-4 border border-amber-200 bg-amber-50 rounded-lg">
                            <label htmlFor="medicalCertificate" className="block text-sm font-bold text-amber-800 mb-2">
                                <i className="fas fa-file-medical mr-2"></i> Doctor's Letter (Mandatory)
                            </label>
                            <input
                                type="file"
                                id="medicalCertificate"
                                onChange={handleFileChange}
                                accept=".pdf, .jpg, .png"
                                className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-[#708993] file:text-white hover:file:bg-[#5a727a]"
                                required={leaveType === 'Personal :eave'}
                            />
                            {medicalCertificate && (
                                <p className="mt-2 text-xs text-amber-700">
                                    <i className="fas fa-check-circle mr-1"></i>
                                    File terpilih: {medicalCertificate.name}
                                </p>
                            )}
                        </div>
                    )}

                    {/* Submit Button */}
                    <button 
                        type="submit" 
                        className="w-full mt-6 bg-[#708993] hover:bg-[#5a727a] text-white py-3 px-4 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        disabled={isSubmitting || !startDate || !endDate || !reason || !title || daysRequested === 0}
                    >
                        {isSubmitting ? (
                            <>
                                <i className="fas fa-spinner fa-spin mr-2"></i>
                                Loading...
                            </>
                        ) : (
                            <>
                                <i className="fas fa-paper-plane mr-2"></i>
                                Send Submit
                            </>
                        )}
                    </button>
                </form>
            )}

            {/* Leave History */}
            {activeLeaveTab === 'history' && (
                <div>
                    {/* Search Box */}
                    <div className="mb-4">
                        <input
                            type="text"
                            placeholder="Search leave history (based on title/reasom/type)..."
                            value={searchKeyword}
                            onChange={(e) => setSearchKeyword(e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:border-[#708993] focus:ring-2 focus:ring-[#708993]/20 bg-white text-black focus:outline-none"
                        />
                    </div>

                    {/* Leave History Table */}
                    <div className="overflow-x-auto border border-gray-200 rounded-lg">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Title
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Type
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Periode
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Day
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Status
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {filteredLeaveHistory.map((leave) => (
                                    <tr key={leave.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-4 py-4">
                                            <div>
                                                <p className="text-sm font-medium text-gray-900">{leave.title}</p>
                                                <p className="text-xs text-gray-500 mt-1 line-clamp-2">{leave.reason}</p>
                                            </div>
                                        </td>
                                        <td className="px-4 py-4 whitespace-nowrap">
                                            <span className="text-sm text-gray-700">{leave.type}</span>
                                        </td>
                                        <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {leave.startDate} <br className="md:hidden" />
                                            s/d {leave.endDate}
                                        </td>
                                        <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {leave.days} Day
                                        </td>
                                        <td className="px-4 py-4 whitespace-nowrap text-sm">
                                            <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                                leave.status === 'Approved' 
                                                    ? 'bg-green-100 text-green-800'
                                                    : leave.status === 'Rejected' 
                                                    ? 'bg-red-100 text-red-800'
                                                    : 'bg-amber-100 text-amber-800'
                                            }`}>
                                                {leave.status === 'Approved' ? 'Approved' : 
                                                 leave.status === 'Rejected' ? 'Ditolak' : 'Wait'}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {filteredLeaveHistory.length === 0 && (
                        <div className="text-center py-8">
                            <i className="fas fa-inbox text-gray-300 text-4xl mb-3"></i>
                            <p className="text-gray-500">
                                {searchKeyword ? 'Tidak ada riwayat cuti yang sesuai dengan pencarian.' : 'Belum ada riwayat cuti.'}
                            </p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default EmployeeLeaveRequest;