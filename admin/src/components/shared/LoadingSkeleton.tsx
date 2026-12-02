import { Skeleton, Box, Card, CardContent, Grid } from '@mui/material';

export const TableLoadingSkeleton = ({ rows = 5 }: { rows?: number }) => (
  <Box>
    {[...Array(rows)].map((_, i) => (
      <Box key={i} sx={{ mb: 2 }}>
        <Skeleton variant="rectangular" height={60} />
      </Box>
    ))}
  </Box>
);

export const CardLoadingSkeleton = ({ cards = 4 }: { cards?: number }) => (
  <Grid container spacing={3}>
    {[...Array(cards)].map((_, i) => (
      <Grid item xs={12} sm={6} md={3} key={i}>
        <Card>
          <CardContent>
            <Skeleton variant="text" width="60%" height={32} />
            <Skeleton variant="text" width="40%" height={48} sx={{ mt: 1 }} />
          </CardContent>
        </Card>
      </Grid>
    ))}
  </Grid>
);

export const GridLoadingSkeleton = ({ items = 8 }: { items?: number }) => (
  <Grid container spacing={2}>
    {[...Array(items)].map((_, i) => (
      <Grid item xs={12} sm={6} md={4} lg={3} key={i}>
        <Card>
          <Skeleton variant="rectangular" height={200} />
          <CardContent>
            <Skeleton variant="text" width="80%" />
            <Skeleton variant="text" width="60%" />
          </CardContent>
        </Card>
      </Grid>
    ))}
  </Grid>
);

export const FormLoadingSkeleton = () => (
  <Box>
    <Skeleton variant="text" width="30%" height={40} sx={{ mb: 3 }} />
    <Skeleton variant="rectangular" height={56} sx={{ mb: 2 }} />
    <Skeleton variant="rectangular" height={56} sx={{ mb: 2 }} />
    <Skeleton variant="rectangular" height={120} sx={{ mb: 2 }} />
    <Skeleton variant="rectangular" height={56} sx={{ mb: 3 }} />
    <Skeleton variant="rectangular" width={120} height={40} />
  </Box>
);

