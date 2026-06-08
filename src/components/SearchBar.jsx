import { InputAdornment, TextField } from '@mui/material';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';

const SearchBar = ({ value, onChange, placeholder = 'Search notifications' }) => (
  <TextField
    fullWidth
    value={value}
    onChange={(event) => onChange(event.target.value)}
    placeholder={placeholder}
    label="Search"
    variant="outlined"
    size="small"
    InputProps={{
      startAdornment: (
        <InputAdornment position="start">
          <SearchRoundedIcon fontSize="small" />
        </InputAdornment>
      ),
    }}
  />
);

export default SearchBar;