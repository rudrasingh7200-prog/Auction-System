import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { auctionAPI } from '../../services/api';
import toast from 'react-hot-toast';

export const fetchAuctions = createAsyncThunk('auctions/fetchAll', async (params, { rejectWithValue }) => {
  try {
    const res = await auctionAPI.getAll(params);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch auctions');
  }
});

export const fetchAuction = createAsyncThunk('auctions/fetchOne', async (id, { rejectWithValue }) => {
  try {
    const res = await auctionAPI.getOne(id);
    return res.data.auction;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch auction');
  }
});

export const createAuction = createAsyncThunk('auctions/create', async (data, { rejectWithValue }) => {
  try {
    const res = await auctionAPI.create(data);
    return res.data.auction;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to create auction');
  }
});

export const deleteAuction = createAsyncThunk('auctions/delete', async (id, { rejectWithValue }) => {
  try {
    await auctionAPI.delete(id);
    return id;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to delete auction');
  }
});

export const fetchMyListings = createAsyncThunk('auctions/myListings', async (params, { rejectWithValue }) => {
  try {
    const res = await auctionAPI.getMyListings(params);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch listings');
  }
});

const auctionSlice = createSlice({
  name: 'auctions',
  initialState: {
    list: [],
    currentAuction: null,
    myListings: [],
    total: 0,
    pages: 1,
    currentPage: 1,
    loading: false,
    error: null,
    filters: {
      category: 'All',
      status: 'active',
      sort: '-createdAt',
      search: '',
    },
  },
  reducers: {
    setCurrentAuction: (state, action) => {
      state.currentAuction = action.payload;
    },
    updateAuctionBid: (state, action) => {
      const { auctionId, currentPrice, highestBidder, totalBids } = action.payload;
      // Update in list
      const idx = state.list.findIndex((a) => a._id === auctionId);
      if (idx !== -1) {
        state.list[idx].currentPrice = currentPrice;
        state.list[idx].highestBidder = highestBidder;
      }
      // Update current auction
      if (state.currentAuction?._id === auctionId) {
        state.currentAuction.currentPrice = currentPrice;
        state.currentAuction.highestBidder = highestBidder;
        if (totalBids !== undefined) {
          state.currentAuction.totalBids = totalBids;
        }
      }
    },
    endAuction: (state, action) => {
      const { auctionId, winner, finalPrice } = action.payload;
      const idx = state.list.findIndex((a) => a._id === auctionId);
      if (idx !== -1) {
        state.list[idx].status = 'ended';
        state.list[idx].winner = winner;
        state.list[idx].currentPrice = finalPrice;
      }
      if (state.currentAuction?._id === auctionId) {
        state.currentAuction.status = 'ended';
        state.currentAuction.winner = winner;
      }
    },
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearCurrentAuction: (state) => {
      state.currentAuction = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAuctions.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchAuctions.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload.auctions;
        state.total = action.payload.total;
        state.pages = action.payload.pages;
        state.currentPage = action.payload.currentPage;
      })
      .addCase(fetchAuctions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchAuction.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchAuction.fulfilled, (state, action) => {
        state.loading = false;
        state.currentAuction = action.payload;
      })
      .addCase(fetchAuction.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createAuction.fulfilled, (state, action) => {
        state.list.unshift(action.payload);
        toast.success('Auction created successfully! 🎉');
      })
      .addCase(createAuction.rejected, (state, action) => {
        toast.error(action.payload);
      })
      .addCase(deleteAuction.fulfilled, (state, action) => {
        state.list = state.list.filter((a) => a._id !== action.payload);
        state.myListings = state.myListings.filter((a) => a._id !== action.payload);
        toast.success('Auction deleted');
      })
      .addCase(deleteAuction.rejected, (state, action) => {
        toast.error(action.payload);
      })
      .addCase(fetchMyListings.fulfilled, (state, action) => {
        state.myListings = action.payload.auctions;
      });
  },
});

export const { setCurrentAuction, updateAuctionBid, endAuction, setFilters, clearCurrentAuction } = auctionSlice.actions;
export default auctionSlice.reducer;
