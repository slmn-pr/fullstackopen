import { Alert as MuiAlert } from "@mui/material";

export default function Alert({ success = true, message = "" }) {
  return (
    <MuiAlert
      severity={success ? "success" : "error"}
      variant="standard"
      sx={{ mb: 2, borderRadius: 2 }}
    >
      {message}
    </MuiAlert>
  );
}
