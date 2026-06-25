import React from 'react';
import { Card, CardContent, Typography, Box, Chip, IconButton, Tooltip } from '@mui/material';
import { 
  Circle as CircleIcon, 
  MarkChatRead as MarkReadIcon,
  FiberManualRecord as UnreadIcon,
  ChevronRight as MoreIcon
} from '@mui/icons-material';
import moment from 'moment';

const getPriorityColor = (priority) => {
  switch (priority) {
    case 'HIGH': return '#E50914';
    case 'MEDIUM': return '#FFA500';
    case 'LOW': return '#4CAF50';
    default: return '#B3B3B3';
  }
};

export default function NotificationCard({ notification, onMarkRead }) {
  const isUnread = notification.status === 'UNREAD';

  return (
    <Card 
      sx={{ 
        mb: 2, 
        position: 'relative',
        transition: 'transform 0.2s, background-color 0.2s',
        '&:hover': {
          transform: 'translateX(4px)',
          bgcolor: 'rgba(255, 255, 255, 0.03)',
        },
        borderLeft: `4px solid ${getPriorityColor(notification.priority)}`
      }}
    >
      <CardContent sx={{ display: 'flex', alignItems: 'flex-start', p: '16px !important' }}>
        <Box sx={{ mr: 2, mt: 0.5 }}>
          {isUnread ? (
            <UnreadIcon color="primary" sx={{ fontSize: 12 }} />
          ) : (
            <CircleIcon sx={{ fontSize: 12, color: 'rgba(255,255,255,0.1)' }} />
          )}
        </Box>
        
        <Box sx={{ flexGrow: 1 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: isUnread ? 'text.primary' : 'text.secondary' }}>
              {notification.title}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {moment(notification.createdAt).fromNow()}
            </Typography>
          </Box>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1, lineHeight: 1.6 }}>
            {notification.message}
          </Typography>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Chip 
              label={notification.notificationType?.name || 'GENERIC'} 
              size="small" 
              sx={{ height: 20, fontSize: '0.65rem', fontWeight: 700, bgcolor: 'rgba(255,255,255,0.05)' }} 
            />
            {isUnread && (
              <Chip 
                label="NEW" 
                size="small" 
                color="primary"
                sx={{ height: 20, fontSize: '0.65rem', fontWeight: 800 }} 
              />
            )}
          </Box>
        </Box>

        {isUnread && (
          <Tooltip title="Mark as read">
            <IconButton size="small" onClick={() => onMarkRead(notification.id)} sx={{ ml: 1 }}>
              <MarkReadIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
            </IconButton>
          </Tooltip>
        )}
      </CardContent>
    </Card>
  );
}
