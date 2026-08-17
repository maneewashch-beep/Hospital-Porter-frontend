import { jwtDecode } from 'jwt-decode'
import { defineStore } from 'pinia'

export const useUserStore = defineStore ("UseStore", {
    state : () => ({
        token: null,
        id: null,
        user: null,
        role: null,
    }),

    actions: {
        SetUser(token){
            if (typeof window != 'undefined') {
                localStorage.setItem("token", token)
                this.token = token
                this.user = jwtDecode(this.token)
                this.id = this.user.id
                this.role = this.user.role
            }
        },
        loadUser() {
            if (typeof window != 'undefined') {
                this.token = localStorage.getItem('token')
                if(!this.token) return

                this.user = jwtDecode(this.token)
                this.id = this.user.id
                this.role = this.user.role
            }
        },
        logout() {
            if (typeof window != 'undefined') {
                localStorage.removeItem('token')
                this.token = null
                this.user = null
                this.id = null
                this.role = null
            }
        }
    }
})