import { Box, Typography, Button } from '@mui/material';
import { Inbox, SearchOff, ErrorOutline } from '@mui/icons-material';

interface EmptyStateProps {
  icon?: 'inbox' | 'search' | 'error';
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

const EmptyState = ({
  icon = 'inbox',
  title,
  description,
  action,
}: EmptyStateProps) => {
  const iconComponents = {
    inbox: Inbox,
    search: SearchOff,
    error: ErrorOutline,
  };

  const IconComponent = iconComponents[icon];

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        py: 8,
        px: 3,
        textAlign: 'center',
      }}
    >
      <IconComponent
        sx={{ fontSize: 80, color: 'text.disabled', mb: 2 }}
      />
      <Typography variant="h6" gutterBottom color="text.secondary">
        {title}
      </Typography>
      {description && (
        <Typography variant="body2" color="text.disabled" sx={{ mb: 3 }}>
          {description}
        </Typography>
      )}
      {action && (
        <Button variant="contained" onClick={action.onClick}>
          {action.label}
        </Button>
      )}
    </Box>
  );
};

export default EmptyState;

