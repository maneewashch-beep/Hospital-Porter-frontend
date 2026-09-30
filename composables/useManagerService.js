import axios from "axios";
import { useUserStore } from "./UserStore";

export const useManagerService = () => {
    const user = useUserStore()

    const getManagerProfile = async () => {
        user.loadUser()
        try {
            const res = await axios('http://192.168.9.27:5000/api/manager/profile', {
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
    const createManagerProfile = async (profileData) => {
        user.loadUser()
        try {
            const res = await axios.post('http://192.168.9.27:5000/api/manager/profile', profileData, {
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
    const updateManagerProfile = async (profileData) => {
        user.loadUser()
        try {
            const res = await axios.put('http://192.168.9.27:5000/api/manager/profile', profileData, {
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

    const getManagerHistory = async (source = '') => {
        user.loadUser()
        try {
            const url = source ? `http://192.168.9.27:5000/api/manager/manager/history?source=${source}` : 'http://192.168.9.27:5000/api/manager/manager/history'
            const res = await axios(url , {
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
    const getEmployee = async () => {
        user.loadUser()
        try {
            const res = await axios('http://192.168.9.27:5000/api/manager/employee', {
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
    const getEmployeeHistory = async (employeeId = '') => {
        user.loadUser()
        try {
            const url = employeeId ? `http://192.168.9.27:5000/api/manager/employee/history?employee_id=${employeeId}` : 'http://192.168.9.27:5000/api/manager/employee/history'
            const res = await axios(url ,{ 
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

     const getWorks = async (date = '') => {
        user.loadUser();
        try {
            const url = date ? `http://192.168.9.27:5000/api/manager/works?date=${date}` : `http://192.168.9.27:5000/api/manager/works`  
            const res = await axios(url , {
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
     const createWorks = async (workData) => {
        user.loadUser()
        try {
            const res = await axios.post('http://192.168.9.27:5000/api/manager/works', workData, {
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
     const updateWorks = async (workId, workData) => {
        user.loadUser()
        try {
            const res = await axios.put(`http://192.168.9.27:5000/api/manager/works/${workId}`, workData, {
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
     const assignWork = async (workId, employeeid) => {
        user.loadUser()
        try {
            const res = await axios.post(`http://192.168.9.27:5000/api/manager/works/${workId}/assign`, { employee_id: employeeid }, {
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
     const cancelWork = async (workId, data) => {
        user.loadUser()
        try {
            const res = await axios.put(`http://192.168.9.27:5000/api/manager/works/${workId}/cancel`, data, {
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

     const getWorkStatus = async () => {
        user.loadUser()
        try {
            const res = await axios('http://192.168.9.27:5000/api/manager/status', {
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
     const getNotify = async (status = '') => {
        user.loadUser()
        try {
            const url = status ? `http://192.168.9.27:5000/api/manager/notify?status=${status}` : 'http://192.168.9.27:5000/api/manager/notify'        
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
     const updateManagerPassword = async (NewPassword) => {
        user.loadUser()
        try {
            const res = await axios.put('http://192.168.9.27:5000/api/manager/password/manager', {newPass: NewPassword}, {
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
        getManagerProfile, createManagerProfile, updateManagerProfile,

        getManagerHistory, getEmployee, getEmployeeHistory,

        getWorks, createWorks, updateWorks, assignWork, cancelWork,

        getWorkStatus, getNotify, updateManagerPassword
     }
} 