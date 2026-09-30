import axios from "axios";
import { useUserStore } from "./UserStore";

export const useSuperVisorService = () => {
    const user = useUserStore()
    // const baseURL = 'http://localhost:5000/api/supervisor'
    const baseURL = 'http://192.168.9.27:5000/api/supervisor'
    const getEmployee = async () => { 
        user.loadUser()
        try {
            const res = await axios(`${baseURL}/employee`, {
                headers: {
                    Authorization: `Bearer ${user.token}`
                }
            })
            return res.data
        } catch (error) {
            console.error(error)
            throw error
        }        
    }

    const getProfileSupervisor = async () => {
        user.loadUser()
        try {
            const res = await axios(`${baseURL}/profile`,{
                headers: {  
                    Authorization: `Bearer ${user.token}`
                }
            })
            return res.data
        } catch (error) {
            console.error(error)
            throw error
        }
    }
    const createProfileSuperVisor = async (profileData) => {
        user.loadUser()
        try {
            const res = await axios.post(`${baseURL}/profile`, profileData ,{
                headers: {
                    Authorization: `Bearer ${user.token}`
                }
            })
            return res.data
        } catch (error) {
            console.error(error)
            throw error
        }
    }

    const updateProfileSuperVisor = async (profileData) => {
        user.loadUser()
        try {
            const res = await axios.put(`${baseURL}/profile`, profileData ,{
                headers: {
                    Authorization: `Bearer ${user.token}`
                }
            })
            return res.data
        } catch (error) {
            console.error(error)
            throw error
        }
    }

    const getNurseHistory = async (userId) => {
        user.loadUser()
        try {
            const res = await axios(`${baseURL}/nurse/history`, {
                headers: {
                    Authorization: `Bearer ${user.token}`
                },
                params: { 
                    user_id: userId 
                }
            })
            return res.data
        } catch (error) {
            console.error(error)
            throw error
        }
    }

    const getNurseTotalHistory = async () => {
        user.loadUser()
        try {
            const res = await axios(`${baseURL}/nurse/total_history`,{
                headers: {
                    Authorization: `Bearer ${user.token}`
                }
            })
            return res.data
        } catch (error) {
            console.error(error)
            throw error
        }
    }
    
    const getEmployeeHistory = async (empId) => {
        user.loadUser()
        try {
            const res = await axios(`${baseURL}/employee/history`, {
                headers: {
                    Authorization: `Bearer ${user.token}`
                }, 
                params: {
                    emp_Id: empId
                }
            })
            return res.data
        } catch (error) {
            console.error(error)
            throw error
        }
    }

    const getEmployeeTotalHistory = async () => {
        user.loadUser()
        try {
            const res = await axios(`${baseURL}/employee/total_history`, {
                headers: {
                    Authorization: `Bearer ${user.token}`
                }
            })
            return res.data
        } catch (error) {
            console.error(error)
            throw error
        }
    }

    const getManagerHistory = async (managerID) => {
        user.loadUser()
        try {
            const res = await axios(`${baseURL}/manager/history`, {
                headers: { 
                    Authorization: `Bearer ${user.token}`
                }, 
                params: {
                    manager_id: managerID
                }
            })
            return res.data
        } catch (error) {
            console.error(error)
            throw error
        }
    }

    const getManagerTotalHistory = async () => {
        user.loadUser()
        try {
            const res = await axios(`${baseURL}/manager/total_history`, {
                headers: {
                    Authorization: `Bearer ${user.token}`
                }
            })
            return res.data
        } catch (error) {
            console.error(error)
            throw error
        }
    }

    const getNotify =async () => {
        user.loadUser()
        try {
            const res = await axios(`${baseURL}/notify`, {
                headers: {
                    Authorization: `Bearer ${user.token}`
                }
            })
            return res.data
        } catch (error) {
            console.error(error)
            throw error          
        }
    }

    const resetPasswordSuperVisor = async (newPass) => {
        user.loadUser()
        try {
            const res = await axios.put(`${baseURL}/password/supervisor`, { newPass }, {
                headers:{
                    Authorization: `Bearer ${user.token}`
                }
            })
            return res.data
        } catch (error) {
            console.error(error)
            throw error
        }
    }

    return {
        getEmployee, getProfileSupervisor , createProfileSuperVisor, updateProfileSuperVisor,
        getNurseHistory, getNurseTotalHistory,
        getEmployeeHistory, getEmployeeTotalHistory,
        getManagerHistory, getManagerTotalHistory,
        getNotify, resetPasswordSuperVisor
    } 
}
