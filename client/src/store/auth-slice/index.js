import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";

const initialState = {
  isAuthenticated: false,
  isLoading: true,
  user: null,
};

// Common axios configuration
const axiosConfig = {
  withCredentials: true,
  headers: {
    "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
    "Pragma": "no-cache"
  }
};

export const registerUser = createAsyncThunk(
  "auth/register",
  async (formData) => {
    const response = await axios.post(
      "http://localhost:5000/api/auth/register",
      formData,
      axiosConfig
    );
    return response.data;
  }
);

export const loginUser = createAsyncThunk(
  "auth/login",
  async (formData) => {
    const response = await axios.post(
      "http://localhost:5000/api/auth/login",
      formData,
      axiosConfig
    );
    return response.data;
  }
);

export const logoutUser = createAsyncThunk(
  "auth/logout",
  async () => {
    const response = await axios.post(
      "http://localhost:5000/api/auth/logout",
      {},
      axiosConfig
    );
    return response.data;
  }
);

export const checkAuth = createAsyncThunk(
  "auth/checkAuth",
  async () => {
    const response = await axios.get(
      "http://localhost:5000/api/auth/check-auth",
      axiosConfig
    );
    return response.data;
  }
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUser: (state, action) => {
      state.user = action.payload;
    },
  },
  extraReducers: (builder) => {
    const handleAuthPending = (state) => {
      state.isLoading = true;
    };
    
    const handleAuthRejected = (state) => {
      state.isLoading = false;
      state.user = null;
      state.isAuthenticated = false;
    };

    builder
      // Registration
      .addCase(registerUser.pending, handleAuthPending)
      .addCase(registerUser.fulfilled, (state) => {
        state.isLoading = false;
        // Consider auto-login here if your API returns user data
      })
      .addCase(registerUser.rejected, handleAuthRejected)

      // Login
      .addCase(loginUser.pending, handleAuthPending)
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user || null;
        state.isAuthenticated = action.payload.success;
      })
      .addCase(loginUser.rejected, handleAuthRejected)

      // Check Authentication
      .addCase(checkAuth.pending, handleAuthPending)
      .addCase(checkAuth.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user || null;
        state.isAuthenticated = action.payload.success;
      })
      .addCase(checkAuth.rejected, handleAuthRejected)

      // Logout
      .addCase(logoutUser.pending, handleAuthPending)
      .addCase(logoutUser.fulfilled, (state) => {
        state.isLoading = false;
        state.user = null;
        state.isAuthenticated = false;
      })
      .addCase(logoutUser.rejected, (state) => {
        state.isLoading = false;
      });
  }
});

export const { setUser } = authSlice.actions;
export default authSlice.reducer;