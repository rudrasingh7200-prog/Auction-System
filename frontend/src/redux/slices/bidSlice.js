import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { bidAPI } from '../../services/api';
import toast from 'react-hot-toast';

export const placeBid = createAsyncThunk('bids/place', async (data, { rejectWithValue }) => {
  try {
    const res = await bidAPI.place(data);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to place bid');
  }
});

export const fetchAuctionBids = createAsyncThunk('bids/fetchAuction', async ({ auctionId, params }, { rejectWithValue }) => {
  try {
    const res = await bidAPI.getAuctionBids(auctionId, params);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch bids');
  }
});

export const fetchMyBids = createAsyncThunk('bids/fetchMy', async (params, { rejectWithValue }) => {
  try {
    const res = await bidAPI.getMyBids(params);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch your bids');
  }
});

const bidSlice = createSlice({
  name: 'bids',
  initialState: {
    auctionBids: [],
    myBids: [],
    placingBid: false,
    loading: false,
    error: null,
    lastBid: null,
  },
  reducers: {
    addBidToHistory: (state, action) => {
      const exists = state.auctionBids.find((b) => b._id === action.payload._id);
      if (!exists) {
        state.auctionBids.unshift(action.payload);
      }
    },
    clearAuctionBids: (state) => {
      state.auctionBids = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(placeBid.pending, (state) => { state.placingBid = true; state.error = null; })
      .addCase(placeBid.fulfilled, (state, action) => {
        state.placingBid = false;
        state.lastBid = action.payload.bid;
        state.auctionBids.unshift(action.payload.bid);
        toast.success(action.payload.message || 'Bid placed!');
      })
      .addCase(placeBid.rejected, (state, action) => {
        state.placingBid = false;
        state.error = action.payload;
        toast.error(action.payload);
      })
      .addCase(fetchAuctionBids.pending, (state) => { state.loading = true; })
      .addCase(fetchAuctionBids.fulfilled, (state, action) => {
        state.loading = false;
        state.auctionBids = action.payload.bids;
      })
      .addCase(fetchAuctionBids.rejected, (state) => { state.loading = false; })
      .addCase(fetchMyBids.fulfilled, (state, action) => {
        state.myBids = action.payload.bids;
      });
  },
});

export const { addBidToHistory, clearAuctionBids } = bidSlice.actions;
export default bidSlice.reducer;
