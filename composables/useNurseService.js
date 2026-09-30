import axios from "axios";
import { useUserStore } from "./UserStore";

export const useNurseService = () => {
    const user = useUserStore()

    const getProfile = async () => {
        user.loadUser()
        try {
            const res = await axios('http://192.168.9.27:5000/api/profile', {
                headers: {
                    Authorization: `Bearer ${user.token}`
                }
            })
            return res.data
        } catch (error) {
            console.error(error);
            throw error;
        }
    }
    const createProfile = async (profileData) => {
        user.loadUser()
        try {
            const res = await axios.post('http://192.168.9.27:5000/api/profile', profileData, {
                headers: {
                    Authorization: `Bearer ${user.token}`
                }
            })
            return res.data
        } catch (error) {
            console.error(error);
            throw error;
        }
    }
    const updateProfile = async (profileData) => {
        user.loadUser()
        try {
            const res = await axios.put('http://192.168.9.27:5000/api/profile', profileData, {
                headers: {
                    Authorization: `Bearer ${user.token}`
                }
            })
            return res.data
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    const getNurseHistory = async () => {
        user.loadUser()
        try {
            const res = await axios('http://192.168.9.27:5000/api/nurse/history', {
                headers: {
                    Authorization: `Bearer ${user.token}`
                }
            })
            return res.data
        } catch (error) {
            console.error(error);
            throw error;
        }
    }
    const getNurseHistoryTotal = async () => {
        user.loadUser()
        try {
            const res = await axios('http://192.168.9.27:5000/api/nurse/total_history', {
                headers: {
                    Authorization: `Bearer ${user.token}`
                }
            })
            return res.data
        } catch (error) {
            console.error(error);
            throw error;
        }
    }


    const getWorks = async (date = '') => {
        user.loadUser()
        try {
            const url = date ? `http://192.168.9.27:5000/api/works?date=${date}` : `http://192.168.9.27:5000/api/works`
            const res = await axios(url, {
                headers: {
                    Authorization: `Bearer ${user.token}`
                }
            })
            return res.data
        } catch (error) {
            console.error(error);
            throw error;
        }
    }
    const createWorks = async (WorksData) => {
        user.loadUser()
        try {
            const res = await axios.post('http://192.168.9.27:5000/api/works', WorksData, {
                headers: {
                    Authorization: `Bearer ${user.token}`
                }
            })
            return res.data
        } catch (error) {
            console.error(error);
            throw error;
        }
    }
    const updateWork = async (WorkID , WorksData) => {
        user.loadUser()
        try {
            const res = await axios.put(`http://192.168.9.27:5000/api/works/${WorkID}` , WorksData, {
                headers: {
                    Authorization: `Bearer ${user.token}`
                }
            })
            return res.data
        } catch (error) {
            console.error(error);
            throw error;
        }
    }
    const cancelWork = async (WorkID, data) => {
        user.loadUser()
        try {
            const res = await axios.put(`http://192.168.9.27:5000/api/works/${WorkID}/cancel`, data, {
                headers: {
                    Authorization: `Bearer ${user.token}`
                }
            })
            return res.data
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    const getWorkStatus = async () => {
        user.loadUser()
        try {
            const res = await axios('http://192.168.9.27:5000/api/status', {
                headers: {
                    Authorization: `Bearer ${user.token}`
                }
            })
            return res.data
        } catch (error) {
            console.error(error);
            throw error;
        }
    }
    const getNotifications = async (status = '') => {
        user.loadUser()
        try {
            const url = status ? `http://192.168.9.27:5000/api/notify?status=${status}` : 'http://192.168.9.27:5000/api/notify'
            const res = await axios(url ,{
                headers: {
                    Authorization: `Bearer ${user.token}`
                }
            })
            return res.data
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    const updateNursePassword = async (newPassword) => {
        user.loadUser()
        try {
            const res = await axios.put('http://192.168.9.27:5000/api/password/nurse', {newPass: newPassword}, {
                headers: {
                    Authorization: `Bearer ${user.token}`
                }
            })
            return res.data
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    return {
        getProfile, createProfile, updateProfile,

        getNurseHistory, getNurseHistoryTotal,

        getWorks, createWorks, updateWork, cancelWork, getWorkStatus,
 
        updateNursePassword, getNotifications
    }
}