import React, { useState, useEffect, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import { 
  Typography, 
  Box, 
  TextField, 
  InputAdornment, 
  Tabs, 
  Tab, 
  CircularProgress,
  Button
} from '@mui/material';
import { Search as SearchIcon, FilterList as FilterIcon } from '@mui/icons-material';
import NotificationCard from '../components/NotificationCard';
import api from '../services/api';
import { useNotifications } from '../context/NotificationContext';

export default function Notifications() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState(0);
  const [cursor, setCursor] = useState(null);
  const [hasMore, setHasMore] = useState(true);
  const { markAsRead } = useNotifications();
  const location = useLocation();

  useEffect(() => {
    if (location.pathname === '/priority') {
      setTab(1); // Default to Unread for Priority Inbox view
    }
  }, [location.pathname]);

  const fetchNotifications = useCallback(async (isInitial = false) => {
    if (loading || (!isInitial && !hasMore)) return;
    
    setLoading(true);
    try {
      const statusFilter = tab === 1 ? 'UNREAD' : tab === 2 ? 'READ' : undefined;
      const res = await api.get('/notifications', {
        params: {
          search,
          status: statusFilter,
          limit: 10,
          cursor: isInitial ? undefined : cursor
        }
      });
      
      const newNotifs = res.data.data;
      if (isInitial) {
        setData(newNotifs);
      } else {
        setData(prev => [...prev, ...newNotifs]);
      }
      
      setHasMore(newNotifs.length === 10);
      setCursor(newNotifs.length > 0 ? newNotifs[newNotifs.length - 1].id : null);
    } catch (err) {
      console.error('Error fetching notifications', err);
    } finally {
      setLoading(false);
    }
  }, [tab, search, cursor, loading, hasMore]);

  useEffect(() => {
    fetchNotifications(true);
  }, [tab, search]); // Re-fetch on tab or search change

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 3, fontWeight: 800 }}>
        Notifications
      </Typography>

      <Box sx={{ mb: 4, display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
        <TextField 
          placeholder="Search notifications..."
          variant="outlined"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ flexGrow: 1, '& .MuiOutlinedInput-root': { bgcolor: 'background.paper' } }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon color="disabled" />
              </InputAdornment>
            ),
          }}
        />
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tab} onChange={(e, v) => setTab(v)} textColor="primary" indicatorColor="primary">
            <Tab label="All" />
            <Tab label="Unread" />
            <Tab label="Read" />
          </Tabs>
        </Box>
      </Box>

      <Box>
        {data.length === 0 && !loading ? (
          <Box sx={{ textAlign: 'center', py: 8 }}>
            <Typography variant="h6" color="text.secondary">No notifications found.</Typography>
          </Box>
        ) : (
          data.map(notif => (
            <NotificationCard 
              key={notif.id} 
              notification={notif} 
              onMarkRead={markAsRead} 
            />
          ))
        )}
      </Box>

      {hasMore && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <Button 
            disabled={loading} 
            onClick={() => fetchNotifications(false)}
            variant="outlined"
          >
            {loading ? <CircularProgress size={24} /> : 'Load More'}
          </Button>
        </Box>
      )}
    </Box>
  );
}
