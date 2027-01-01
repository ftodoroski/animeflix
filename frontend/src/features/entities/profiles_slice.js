import { createSlice } from '@reduxjs/toolkit';
import { fetchAllProfiles, createProfile, modifyProfile, deleteProfile } from '../../utils/profiles_api_util';

const initialState = {
    items: [],
    isLoading: false,
};

const sortProfilesOldestFirst = (profiles) => {
    if (!Array.isArray(profiles)) return [];
    return [...profiles].sort((a, b) => {
        if (a.created_at && b.created_at) {
            return new Date(a.created_at) - new Date(b.created_at);
        }
        return (a.id || 0) - (b.id || 0);
    });
};

const profilesSlice = createSlice({
    name: 'profiles',
    initialState,
    reducers: {
        logoutUserProfiles: () => initialState,
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchAllProfiles.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(fetchAllProfiles.fulfilled, (state, action) => {
                state.items = sortProfilesOldestFirst(action.payload);
                state.isLoading = false;
            })
            .addCase(fetchAllProfiles.rejected, (state) => {
                state.isLoading = false;
            })
            .addCase(createProfile.fulfilled, (state, action) => {
                state.items = sortProfilesOldestFirst([...state.items, action.payload]);
            })
            .addCase(modifyProfile.fulfilled, (state, action) => {
                state.items = state.items.map((profile) =>
                    profile.id == action.payload.id ? action.payload : profile
                );
            })
            .addCase(deleteProfile.fulfilled, (state, action) => {
                const profileId = action.payload;
                state.items = state.items.filter((profile) => profile.id != profileId);
            });
    },
});

export const { logoutUserProfiles } = profilesSlice.actions;
export default profilesSlice.reducer;

export const selectAllProfiles = (state) => state.entities?.profiles?.items ?? [];
export const selectAreProfilesLoading = (state) => Boolean(state.entities?.profiles?.isLoading);
