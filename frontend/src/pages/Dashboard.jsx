import React from 'react';
import { Grid, Typography, Box, Paper, Button, Divider } from '@mui/material';
import { 
  NotificationsNone as NotifIcon, 
  TrendingUp as TrendIcon, 
  ErrorOutline as HighPriorityIcon,
  Schedule as RecentIcon 
} from '@mui/icons-material';
import StatCard from '../components/StatCard';
import NotificationCard from '../components/NotificationCard';
import { useNotifications } from '../context/NotificationContext';

export default function Dashboard() {
  const { priorityNotifications, unreadCount, markAsRead } = useNotifications();

  return (
    <Box>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom sx={{ letterSpacing: -0.5 }}>
          Welcome back, <span style={{ color: '#E50914' }}>Aditya</span>
        </Typography>
        <Typography variant="subtitle1">
          You have {unreadCount} unread notifications waiting for your attention.
        </Typography>
      </Box>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={4}>
          <StatCard 
            title="Unread Alerts" 
            value={unreadCount} 
            icon={<NotifIcon />} 
            color="#E50914" 
          />
        </Grid>
        <Grid item xs={12} md={4}>
          <StatCard 
            title="Priority Inbox" 
            value={priorityNotifications.length} 
            icon={<HighPriorityIcon />} 
            color="#FFA500" 
          />
        </Grid>
        <Grid item xs={12} md={4}>
          <StatCard 
            title="Engagement" 
            value="92%" 
            icon={<TrendIcon />} 
            color="#4CAF50" 
          />
        </Grid>
      </Grid>

      <Grid container spacing={4}>
        <Grid item xs={12} lg={8}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <HighPriorityIcon color="primary" /> Priority Inbox
            </Typography>
            <Button color="primary" sx={{ fontWeight: 700 }}>View All</Button>
          </Box>
          <Paper sx={{ p: 2, bgcolor: 'transparent', border: 'none' }}>
            {priorityNotifications.length === 0 ? (
              <Typography color="text.secondary">No high priority notifications.</Typography>
            ) : (
              priorityNotifications.map(notif => (
                <NotificationCard 
                  key={notif.id} 
                  notification={notif} 
                  onMarkRead={markAsRead} 
                />
              ))
            )}
          </Paper>
        </Grid>

        <Grid item xs={12} lg={4}>
          <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
            <RecentIcon color="primary" /> Quick Actions
          </Typography>
          <Paper sx={{ p: 3, mb: 3 }}>
            <Button variant="contained" fullWidth sx={{ mb: 2, py: 1.5 }}>
              Create Broadcast
            </Button>
            <Button variant="outlined" fullWidth sx={{ py: 1.5 }}>
              Mark All as Read
            </Button>
          </Paper>
          
          <Typography variant="h6" gutterBottom sx={{ mb: 2 }}>
            System Status
          </Typography>
          <Paper sx={{ p: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
              <Typography variant="body2" color="text.secondary">Database</Typography>
              <Typography variant="body2" sx={{ color: '#4CAF50' }}>Connected</Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
              <Typography variant="body2" color="text.secondary">Real-time</Typography>
              <Typography variant="body2" sx={{ color: '#4CAF50' }}>Active</Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography variant="body2" color="text.secondary">Workers</Typography>
              <Typography variant="body2" sx={{ color: '#4CAF50' }}>2 Running</Typography>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
