import { Paper, TablePagination } from '@mui/material';
import { PAGE_SIZE_OPTIONS } from '../utils/constants';

const NotificationPagination = ({ count, page, rowsPerPage, onPageChange, onRowsPerPageChange }) => (
  <Paper elevation={0} variant="outlined" sx={{ overflow: 'hidden', borderRadius: 4 }}>
    <TablePagination
      component="div"
      count={count}
      page={Math.max(page - 1, 0)}
      rowsPerPage={rowsPerPage}
      rowsPerPageOptions={PAGE_SIZE_OPTIONS}
      onPageChange={(_, nextPage) => onPageChange(nextPage + 1)}
      onRowsPerPageChange={(event) => onRowsPerPageChange(Number(event.target.value))}
      labelRowsPerPage="Per page"
    />
  </Paper>
);

export default NotificationPagination;