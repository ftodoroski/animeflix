import { createSlice } from '@reduxjs/toolkit';
import {
    fetchWatchlistPrograms,
    addProgramToWatchlist,
    deleteProgramFromWatchlist,
} from '../../utils/watchlist_api_util';
import { logoutProfile } from '../auth/auth_slice';

const initialState = {
    items: [],
    lastRemoved: null,
};

const watchlistSlice = createSlice({
    name: 'watchlist',
    initialState,
    reducers: {
        clearLastRemovedWatchlistItem: (state) => {
            state.lastRemoved = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchWatchlistPrograms.pending, (state) => {
                state.items = [];
                state.lastRemoved = null;
            })
            .addCase(fetchWatchlistPrograms.fulfilled, (state, action) => {
                state.items = [...action.payload].sort((a, b) => a.id - b.id);
            })
            .addCase(addProgramToWatchlist.fulfilled, (state, action) => {
                state.items.push(action.payload);
                state.items.sort((a, b) => a.id - b.id);
            })
            .addCase(deleteProgramFromWatchlist.pending, (state, action) => {
                const watchlistEntryId = action.meta.arg;
                const removedEntry = state.items.find(
                    (entry) => entry.id === watchlistEntryId
                );

                if (removedEntry) {
                    state.lastRemoved = {
                        watchlistId: removedEntry.id,
                        programId: removedEntry.program_id ?? removedEntry.id,
                        title: removedEntry.title || null,
                        timestamp: Date.now(),
                    };
                }

                state.items = state.items.filter(
                    (entry) => entry.id !== watchlistEntryId
                );
            })
            .addCase(logoutProfile, () => initialState);
    },
});

export const { clearLastRemovedWatchlistItem } = watchlistSlice.actions;
export default watchlistSlice.reducer;

export const selectWatchlist = (state) => state.entities.watchlist.items;
export const selectLastRemovedWatchlistItem = (state) =>
    state.entities.watchlist.lastRemoved;
