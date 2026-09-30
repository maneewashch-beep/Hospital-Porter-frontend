import axios from 'axios'
import { useUserStore } from './UserStore'
import { useRouter } from 'vue-router'

export const useService = () => {
    const user = useUserStore();
    const router = useRouter();

    const login = async (u,p) => {
        // user.loadUser();
        try {
            const res = await axios.post('http://192.168.9.27:5000/api/login', {
                username: u,
                password: p
            })
                user.SetUser(res.data.data.token)
                // alert(res.data.message)

                // if(user.role === 'nurse') router.push('/Nurse')
                // else if(user.role === 'employee') router.push('/Employee')
                // else if(user.role === 'manager') router.push('/Manager')
                // else if(user.role === 'supervisor') router.push('/Supervisor')
                // else if(user.role === 'admin') router.push('/Admin')
                return res.data
        } catch (error) {
            // alert(error.response?.data?.message || 'login fail')
            console.log(error);
            throw error;
        }
    }

    const logout = async () => {
        user.loadUser()
        try {
            await axios.post('http://192.168.9.27:5000/api/logout')
            user.logout()
            router.push('/Login')
        } catch (error) {
            console.log(error);
            throw error;
        }
    }

    return {
        login, logout
    }
}