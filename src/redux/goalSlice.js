import { createSlice } from "@reduxjs/toolkit";

const goalSlice = createSlice({
    name: 'goals', 
    initialState: [], 
    reducers: {
        
        setGoals: (state, action) => {
            return action.payload;
        },
        
        addGoal: (state, action) => {
            state.push(action.payload); 
        },
        
        updateGoal: (state, action) => {
            const { id, updates } = action.payload;
            const goalIndex = state.findIndex(goal => goal._id === id);
            if (goalIndex !== -1) {
                state[goalIndex] = { ...state[goalIndex], ...updates };
            }
        },
    },
});


export const { setGoals, addGoal, updateGoal } = goalSlice.actions;


export default goalSlice.reducer;