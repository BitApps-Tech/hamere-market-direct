import { ListItem, ListItemButton, ListItemIcon, ListItemText } from '@mui/material';
import { NavLink } from 'react-router-dom';
import { ReactNode } from 'react';
import { Can } from '../AuthGuard';

interface SidebarItemProps {
  text: string;
  icon: ReactNode;
  path: string;
  permission?: string;
}

const SidebarItem = ({ text, icon, path, permission }: SidebarItemProps) => {
  return (
    <Can permission={permission} fallback={null}>
      <ListItem disablePadding>
        <ListItemButton
          component={NavLink}
          to={path}
          sx={{
            '&.active': {
              bgcolor: 'primary.main',
              color: 'primary.contrastText',
              '& .MuiListItemIcon-root': {
                color: 'primary.contrastText',
              },
            },
          }}
        >
          <ListItemIcon sx={{ color: 'inherit' }}>{icon}</ListItemIcon>
          <ListItemText primary={text} />
        </ListItemButton>
      </ListItem>
    </Can>
  );
};

export default SidebarItem;

