import axios from "axios";
import { useUserStore } from "./UserStore"

export const useAdminService = () => {
    const user = useUserStore()
    // const baseURL = 'http://localhost:5000/api/admin'
    const baseURL = 'http://192.168.9.27:5000/api/admin'
    const getHeaders = () => {
        return {
            headers: {
                Authorization: `Bearer ${user.token}`
            }
        } 
    }

    const getProfileAdmin = async () => {
        try {
            user.loadUser()
            const res = await axios(`${baseURL}/profile`, getHeaders())
            return res.data
        } catch (error) {
            console.error(error)
            throw error
        }
    }

    const createProfileAdmin = async (profildata) => {
       try {
            user.loadUser()
            const res = await axios.post(`${baseURL}/profile`, getHeaders())
            return res.data            
        } catch (error) {
            console.error(error)
            throw error
        }
    }

    const updateProfileAdmin = async (profiledata) => {
        try {
            user.loadUser()
            const res = await axios.put(`${baseURL}/profile`, getHeaders())
            return res.data
        } catch (error) {
            console.error(error)
            throw error
        }
    }

    const getWardHistory = async (userId) => {
        try {
            user.loadUser()
            const res = await axios(`${baseURL}/nurse/history`, {
                ...getHeaders(),
                params: {user_id: userId}
            })
            return res.data
        } catch (error) {
            console.error(error)
            throw error
        }
    }
    const getWardTotalHistory = async () => {
        try {
            user.loadUser()
            const res = await axios(`${baseURL}/nurse/total_history`, getHeaders())
            return res.data
        } catch (error) {
            console.error(error);
            throw error
        }
    }
    const getEmployeeHistory = async (empId) => {
        try {
            user.loadUser()
            const res = await axios(`${baseURL}/employee/history`,{
                ...getHeaders(),
                params: {emp_id: empId}
            })
            return res.data 
        } catch (error) {
            console.error(error);
            throw error
        }
    }
    const getEmployeeTotalHistory = async () => {
        try {
            user.loadUser()
            const res = await axios(`${baseURL}/employee/total_history`, getHeaders())
            return res.data
        } catch (error) {
            console.error(error)
            throw error
        }
    }
    const getManagerHistory = async (managerId) => {
        try {
            user.loadUser()
            const res = await axios(`${baseURL}/manager/history`, {
                ...getHeaders(),
                params: {manager_id: managerId}
            })
            return res.data
        } catch (error) {
            console.error(error)
            throw error
        }
    }
    const getManagerTotalHistory = async () => {
        try {
            user.loadUser()
            const res = await axios(`${baseURL}/manager/total_history`, getHeaders())
            return res.data
        } catch (error) {
            console.error(error)
            throw error
        }
    }

    const createWork = async (workData) => {
        try {
            user.loadUser()
            const res = await axios.post(`${baseURL}/works`, workData, getHeaders())
            return res.data
        } catch (error) {
            console.error(error)
            throw error
        }
    }
    const assignWork = async (workId , workData) => {
        try {
            user.loadUser()
            const res = await axios.put(`${baseURL}/works/${workId}`, workData, getHeaders())
            return res.data
        } catch (error) {
            console.error(error)
            throw error
        }
    }
    const updateWork = async (workId, workData) => {
        try {
            user.loadUser()
            const res = await axios.put(`${baseURL}/works/${workId}`, workData , getHeaders())
            return res.data
        } catch (error) {
            console.error(error)
            throw error
        }
    }
    const getWorks = async () => {
        try {
            user.loadUser()
            const res = await axios(`${baseURL}/works`, getHeaders())
            return res.data 
        } catch (error) {
            console.error(error)
            throw error
        }
    }
    const cancelWork = async (workId, reason) => {
        try {
            user.loadUser()
            const res = await axios.put(`${baseURL}/works/${workId}/cancel`, { reason }, getHeaders())
            return res.data
        } catch (error) {
            console.error(error)
            throw error
        }
    }

    const getUsers = async () => {
        try {
            user.loadUser()
            const res = await axios(`${baseURL}/users`, getHeaders())
            return res.data
        } catch (error) {
            console.error(error)
            throw error
        }
    }
    const createUser = async (userId, userData) => {
        try {
            user.loadUser()
            const res = await axios.post(`${baseURL}/users/${userId}`, userData, getHeaders())
            return res.data
        } catch (error) {
            console.error(error)
            throw error
        }
    }
    const updateUser = async (userId, userData) => {
        try {
            user.loadUser()
            const res = await axios.put(`${baseURL}/users/${userId}`, userData, getHeaders())
            return res.data
        } catch (error) {
            console.error(error)
            throw error
        }
    }

    const resetUserPassword = async (targetUserId, newPassword) => {
        try {
            user.loadUser()
            const res = await axios.put(`${baseURL}/password/users`,{
                target_user_id: targetUserId,
                new_password: newPassword
            }, getHeaders())
            return res.data
        } catch (error) {
            console.error(error)
            throw error
        }
    }

    const notify = async () => {
        try {
            user.loadUser()
            const res = await axios(`${baseURL}/notify`, getHeaders())
            return res.data
        } catch (error) {
            console.error(error)
            throw error
        }
    }

    return {
        getProfileAdmin, createProfileAdmin, updateProfileAdmin,

        getWardHistory, getWardTotalHistory,

        getEmployeeHistory, getEmployeeTotalHistory,

        getManagerHistory, getManagerTotalHistory,

        getWorks, createWork, updateWork, cancelWork, assignWork,

        getUsers, createUser, updateUser,

        resetUserPassword, notify
    }
}