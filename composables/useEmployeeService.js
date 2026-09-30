import axios from "axios";
import { useUserStore } from "./UserStore";

export const useEmployeeService = () => {
    const user = useUserStore()

    const getEmployeeProfile = async () => {
        user.loadUser()
        try {
            const res = await axios('http://192.168.9.27:5000/api/employee/profile', {
                headers: {
                    Authorization: `Bearer ${user.token}`
                }
            })
            return res.data
        } catch (error) {
            console.error(error)
        }
    }
    const createEmployeeProfile = async (ProfileData) => {
        user.loadUser()
        try {
            const res = await axios.post('http://192.168.9.27:5000/api/employee/profile', ProfileData, {
                headers: {
                    Authorization: `Bearer ${user.token}`
                }
            })
            return res.data
        } catch (error) {
            console.error(error)
            throw error;
        }
    }
    const updateEmployeeProfile = async (ProfileData) => {
        user.loadUser()
        try {
            const res = await axios.put('http://192.168.9.27:5000/api/employee/profile', ProfileData, {
                headers: {
                    Authorization: `Bearer ${user.token}`
                }
            })
            return res.data
        } catch (error) {
            console.error(error)
            throw error;
        }
    }

    const getEmployeeHistory = async () => {
        user.loadUser()
        try {
            const res = await axios('http://192.168.9.27:5000/api/employee/employee/history', {
                headers: {
                    Authorization: `Bearer ${user.token}`
                }
            })
            return res.data
        } catch (error) {
            console.error(error)
            throw error;
        }
    }
    const getEmployeeAssign = async () => {
        user.loadUser()
        try {
            const res = await axios('http://192.168.9.27:5000/api/employee/employee/assign', {
                headers: {
                    Authorization: `Bearer ${user.token}`
                }
            })
            return res.data
        } catch (error) {
            console.error(error)
            throw error;
        }
    }

    const getEmployeeWorks = async (date = '') => {
        user.loadUser()
        try {
            const url = date ? `http://192.168.9.27:5000/api/employee/works?date=${date}`: 'http://192.168.9.27:5000/api/employee/works'
            const res = await axios(url, {
                headers: {
                    Authorization: `Bearer ${user.token}`
                }
            })
            return res.data
        } catch (error) {
            console.error(error)
            throw error;
        }
    }
    const updateEmployeeWorkStatus = async (workID, newStatus) => {
        user.loadUser()
        try {
            const res = await axios.put(`http://192.168.9.27:5000/api/employee/works/assign/${workID}/status`, { status: newStatus }, {
                headers: {
                    Authorization: `Bearer ${user.token}`
                }
            })
            return res.data
        } catch (error) {
            console.error(error)
            throw error;
        }
    }

    const getEmployeeStatus = async () => {
        user.loadUser()
        try {
            const res = await axios('http://192.168.9.27:5000/api/employee/status', {
                headers: {
                    Authorization: `Bearer ${user.token}`
                }
            })
            return res.data
        } catch (error) {
            console.error(error)   
            throw error;         
        }
    }
    const getEmployeeNotifications = async (status = '') => {
        user.loadUser()
        try {
            const url = status ? `http://192.168.9.27:5000/api/employee/notify?status=${status}` : 'http://192.168.9.27:5000/api/employee/notify'
            const res = await axios(url, { 
                headers: {
                    Authorization: `Bearer ${user.token}`
                }
            })
            return res.data
        } catch (error) {
            console.error(error)
            throw error;
        }
    }
    const updaterEmployeePassword = async (newEmployeePassword) => {
        user.loadUser()
        try {
            const res = await axios.put('http://192.168.9.27:5000/api/employee/password/employee', {newPass: newEmployeePassword} ,{
                headers: {
                    Authorization: `Bearer ${user.token}`
                }
            })
            return res.data
        } catch (error) {
            console.error(error)
            throw error;
        }
    }
    return {
        getEmployeeProfile, createEmployeeProfile, updateEmployeeProfile,

        getEmployeeHistory, getEmployeeAssign, getEmployeeWorks, updateEmployeeWorkStatus,

        getEmployeeStatus, getEmployeeNotifications, updaterEmployeePassword
    }
} 