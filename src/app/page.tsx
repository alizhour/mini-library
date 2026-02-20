"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import {
  Box,
  AppBar,
  Toolbar,
  Typography,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  IconButton,
  Card,
  CardContent,
  TextField,
  InputAdornment,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  TablePagination,
  Paper,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  useTheme,
  useMediaQuery,
  Alert,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  SelectChangeEvent,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import DashboardIcon from "@mui/icons-material/Dashboard";
import Inventory2Icon from "@mui/icons-material/Inventory2";
import SearchIcon from "@mui/icons-material/Search";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import ExitToAppIcon from "@mui/icons-material/ExitToApp";
import LoginIcon from "@mui/icons-material/Login";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import FilterListIcon from "@mui/icons-material/FilterList";
import LogoutIcon from "@mui/icons-material/Logout";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import type { Book } from "@/types/books";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  fetchBooks,
  fetchBooksStats,
  fetchDueAlerts,
  createBook,
  updateBook,
  deleteBook,
  checkOutBook,
  checkInBook,
  clearBooksError,
} from "@/store/slices/booksSlice";
import { logout } from "@/store/slices/authSlice";
import { selectUserRole } from "@/store/selectors/authSelectors";

const DRAWER_WIDTH = 260;

const STAT_CARDS = [
  { key: "totalBooks" as const, label: "Total Books", color: "#1976d2" },
  { key: "available" as const, label: "Available", color: "#2e7d32" },
  { key: "checkedOut" as const, label: "Checked Out", color: "#ed6c02" },
  { key: "overdue" as const, label: "Overdue", color: "#d32f2f" },
];

type SortColumn = "title" | "author" | "category" | "status" | "dueDate";

function downloadCsv(rows: Book[]) {
  const headers = ["Title", "Author", "ISBN", "Category", "Status", "Due Date", "Borrowed By", "Borrower Phone"];
  const escape = (v: string) => (v.includes(",") || v.includes('"') ? `"${v.replace(/"/g, '""')}"` : v);
  const line = (b: Book) =>
    [b.title, b.author, b.isbn, b.category, b.status === "available" ? "Available" : "Checked Out", b.dueDate ?? "", b.borrowedBy ?? "", b.borrowedByPhone ?? ""].map(escape).join(",");
  const csv = [headers.join(","), ...rows.map(line)].join("\r\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `books-export-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function DashboardPage() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const dispatch = useAppDispatch();
  const router = useRouter();
  const userRole = useAppSelector(selectUserRole);
  const isAdmin = userRole === "admin";
  const { books, stats, dueAlerts, loading, statsLoading, dueAlertsLoading, error } = useAppSelector((s) => s.books);

  const [drawerOpen, setDrawerOpen] = useState(!isMobile);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [orderBy, setOrderBy] = useState<SortColumn>("title");
  const [order, setOrder] = useState<"asc" | "desc">("asc");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [editForm, setEditForm] = useState({ title: "", author: "", isbn: "", category: "" });
  const [newBook, setNewBook] = useState({
    title: "",
    author: "",
    isbn: "",
    category: "Technology",
  });
  const [checkoutDialogOpen, setCheckoutDialogOpen] = useState(false);
  const [checkoutBook, setCheckoutBook] = useState<Book | null>(null);
  const [checkoutForm, setCheckoutForm] = useState({
    borrowedBy: "",
    borrowedByPhone: "",
    dueDate: "",
  });

  useEffect(() => {
    void dispatch(fetchBooks());
    void dispatch(fetchBooksStats());
    void dispatch(fetchDueAlerts());
  }, [dispatch]);

  const categories = useMemo(() => {
    const set = new Set(books.map((b) => b.category).filter(Boolean));
    return Array.from(set).sort();
  }, [books]);

  const filteredBooks = useMemo(() => {
    let list = books;
    const q = search.toLowerCase().trim();
    if (q) {
      list = list.filter(
        (b) =>
          b.title.toLowerCase().includes(q) ||
          b.author.toLowerCase().includes(q) ||
          b.category.toLowerCase().includes(q) ||
          b.isbn.includes(q)
      );
    }
    if (statusFilter !== "all") {
      list = list.filter((b) => b.status === statusFilter);
    }
    if (categoryFilter !== "all") {
      list = list.filter((b) => b.category === categoryFilter);
    }
    return list;
  }, [books, search, statusFilter, categoryFilter]);

  const sortedBooks = useMemo(() => {
    const sorted = [...filteredBooks].sort((a, b) => {
      let cmp = 0;
      switch (orderBy) {
        case "title":
          cmp = a.title.localeCompare(b.title);
          break;
        case "author":
          cmp = a.author.localeCompare(b.author);
          break;
        case "category":
          cmp = a.category.localeCompare(b.category);
          break;
        case "status":
          cmp = a.status.localeCompare(b.status);
          break;
        case "dueDate":
          cmp = (a.dueDate ?? "").localeCompare(b.dueDate ?? "");
          break;
        default:
          return 0;
      }
      return order === "asc" ? cmp : -cmp;
    });
    return sorted;
  }, [filteredBooks, orderBy, order]);

  const paginatedBooks = useMemo(() => {
    const start = page * rowsPerPage;
    return sortedBooks.slice(start, start + rowsPerPage);
  }, [sortedBooks, page, rowsPerPage]);

  const handleSort = (column: SortColumn) => {
    const isAsc = orderBy === column && order === "asc";
    setOrder(isAsc ? "desc" : "asc");
    setOrderBy(column);
    setPage(0);
  };

  const handleChangePage = (_: unknown, newPage: number) => setPage(newPage);
  const handleChangeRowsPerPage = (e: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(e.target.value, 10));
    setPage(0);
  };

  const handleExportCsv = () => downloadCsv(sortedBooks);
  const hasActiveFilters = statusFilter !== "all" || categoryFilter !== "all" || search.trim() !== "";
  const clearFilters = () => {
    setSearch("");
    setStatusFilter("all");
    setCategoryFilter("all");
    setPage(0);
  };

  const handleAddBook = () => {
    if (!newBook.title.trim() || !newBook.author.trim()) return;
    void dispatch(
      createBook({
        title: newBook.title.trim(),
        author: newBook.author.trim(),
        isbn: newBook.isbn.trim() || undefined,
        category: newBook.category.trim() || undefined,
      })
    ).then(() => {
      void dispatch(fetchBooksStats());
      void dispatch(fetchDueAlerts());
    });
    setNewBook({ title: "", author: "", isbn: "", category: "Technology" });
    setAddDialogOpen(false);
  };

  const handleEditOpen = (book: Book) => {
    setEditingBook(book);
    setEditForm({
      title: book.title,
      author: book.author,
      isbn: book.isbn ?? "",
      category: book.category ?? "Technology",
    });
    setEditDialogOpen(true);
  };

  const handleEditSave = () => {
    if (!editingBook || !editForm.title.trim() || !editForm.author.trim()) return;
    void dispatch(
      updateBook({
        id: editingBook.id,
        dto: {
          title: editForm.title.trim(),
          author: editForm.author.trim(),
          isbn: editForm.isbn.trim() || undefined,
          category: editForm.category.trim() || undefined,
        },
      })
    ).then(() => {
      void dispatch(fetchBooksStats());
      void dispatch(fetchDueAlerts());
      setEditDialogOpen(false);
      setEditingBook(null);
    });
  };

  const handleDelete = (id: string) =>
    void dispatch(deleteBook(id)).then(() => {
      dispatch(fetchBooksStats());
      dispatch(fetchDueAlerts());
    });

  const handleCheckOutOpen = (book: Book) => {
    const inTwoWeeks = new Date();
    inTwoWeeks.setDate(inTwoWeeks.getDate() + 14);
    const dueDate = inTwoWeeks.toISOString().slice(0, 10);
    setCheckoutBook(book);
    setCheckoutForm({ borrowedBy: "", borrowedByPhone: "", dueDate });
    setCheckoutDialogOpen(true);
  };

  const handleCheckOutSubmit = () => {
    if (!checkoutBook || !checkoutForm.borrowedBy.trim() || !checkoutForm.borrowedByPhone.trim())
      return;
    void dispatch(
      checkOutBook({
        id: checkoutBook.id,
        body: {
          borrowedBy: checkoutForm.borrowedBy.trim(),
          borrowedByPhone: checkoutForm.borrowedByPhone.trim(),
          dueDate: checkoutForm.dueDate.trim() || undefined,
        },
      })
    ).then(() => {
      void dispatch(fetchBooksStats());
      void dispatch(fetchDueAlerts());
      setCheckoutDialogOpen(false);
      setCheckoutBook(null);
    });
  };

  const handleCheckIn = (book: Book) =>
    void dispatch(checkInBook(book.id)).then(() => {
      dispatch(fetchBooksStats());
      dispatch(fetchDueAlerts());
    });

  const pathname = usePathname();
  const drawer = (
    <Box sx={{ pt: 2, pb: 2 }}>
      <Typography variant="h6" sx={{ px: 2, mb: 1, fontWeight: 600 }}>
        Aspire
      </Typography>
      <List>
        <ListItemButton component={Link} href="/" selected={pathname === "/"}>
          <ListItemIcon><DashboardIcon /></ListItemIcon>
          <ListItemText primary="Library" />
        </ListItemButton>
        <ListItemButton component={Link} href="/inventory" selected={pathname === "/inventory"}>
          <ListItemIcon><Inventory2Icon /></ListItemIcon>
          <ListItemText primary="Inventory" />
        </ListItemButton>
      </List>
    </Box>
  );

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "grey.50" }}>
      <AppBar
        position="fixed"
        sx={{
          zIndex: theme.zIndex.drawer + 1,
          bgcolor: "background.paper",
          color: "text.primary",
          boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
        }}
      >
        <Toolbar>
          <IconButton
            color="inherit"
            edge="start"
            onClick={() => setDrawerOpen(!drawerOpen)}
            sx={{ mr: 1, display: { md: "none" } }}
          >
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1, fontWeight: 600 }}>
            Library Dashboard
          </Typography>
          <IconButton color="inherit" onClick={() => { dispatch(logout()); router.push("/login"); }} title="Log out" aria-label="Log out">
            <LogoutIcon />
          </IconButton>
        </Toolbar>
      </AppBar>

      <Drawer
        variant={isMobile ? "temporary" : "permanent"}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        sx={{
          width: DRAWER_WIDTH,
          flexShrink: 0,
          "& .MuiDrawer-paper": {
            width: DRAWER_WIDTH,
            boxSizing: "border-box",
            top: { xs: 56, md: 64 },
            height: { xs: "calc(100vh - 56px)", md: "calc(100vh - 64px)" },
            borderRight: "1px solid",
            borderColor: "divider",
            bgcolor: "background.paper",
          },
        }}
      >
        {drawer}
      </Drawer>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          width: { md: `calc(100% - ${DRAWER_WIDTH}px)` },
          mt: 7,
        }}
      >
        {error && (
          <Alert severity="error" onClose={() => dispatch(clearBooksError())} sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {/* Stats */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          {STAT_CARDS.map(({ key, label, color }) => (
            <Grid size={{ xs: 6, md: 3 }} key={key}>
              <Card sx={{ borderRadius: 2, boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}>
                <CardContent>
                  <Typography color="text.secondary" variant="body2" gutterBottom>
                    {label}
                  </Typography>
                  {statsLoading ? (
                    <CircularProgress size={28} sx={{ color }} />
                  ) : (
                    <Typography variant="h4" fontWeight={700} sx={{ color }}>
                      {(stats?.[key] ?? 0).toLocaleString()}
                    </Typography>
                  )}
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* AI Due soon & overdue */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid size={{ xs: 12, md: 6 }}>
            <Paper sx={{ p: 2, borderRadius: 2, boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}>
              <Typography variant="subtitle1" fontWeight={600} gutterBottom sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                <AutoAwesomeIcon color="primary" fontSize="small" />
                Due Soon & Overdue
              </Typography>
              {dueAlertsLoading ? (
                <Box sx={{ height: 160, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <CircularProgress />
                </Box>
              ) : dueAlerts.length === 0 ? (
                <Typography color="text.secondary" variant="body2" sx={{ py: 2 }}>
                  No books due in the next 7 days or overdue.
                </Typography>
              ) : (
                <Box component="ul" sx={{ m: 0, pl: 2.5, "& li": { py: 0.5 } }}>
                  {dueAlerts.slice(0, 5).map((a) => (
                    <li key={a.bookId}>
                      <Typography variant="body2">
                        <strong>{a.title}</strong> — Due {a.dueDate}
                        {a.daysUntilDue < 0 ? ` (${Math.abs(a.daysUntilDue)} days overdue)` : a.daysUntilDue === 0 ? " (today)" : ` (in ${a.daysUntilDue} days)`}.
                        Borrowed by {a.borrowedBy}. {a.suggestion}
                        {" "}
                        <Chip label={a.priority === "overdue" ? "Overdue" : "Due soon"} size="small" color={a.priority === "overdue" ? "error" : "warning"} sx={{ ml: 0.5 }} />
                      </Typography>
                    </li>
                  ))}
                </Box>
              )}
            </Paper>
          </Grid>
        </Grid>

        {/* Charts */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid size={{ xs: 12, md: 6 }}>
            <Paper sx={{ p: 2, borderRadius: 2, boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}>
              <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                Books by Category
              </Typography>
              {statsLoading || !stats?.byCategory?.length ? (
                <Box sx={{ height: 260, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <CircularProgress />
                </Box>
              ) : (
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie
                      data={stats.byCategory}
                      dataKey="count"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={90}
                      label={false}
                    >
                      {stats.byCategory.map((entry, i) => (
                        <Cell key={i} fill={entry.fill} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </Paper>
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Paper sx={{ p: 2, borderRadius: 2, boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}>
              <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                Checkouts & Returns (This Week)
              </Typography>
              {statsLoading || !stats?.checkoutsThisWeek?.length ? (
                <Box sx={{ height: 260, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <CircularProgress />
                </Box>
              ) : (
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={stats.checkoutsThisWeek} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                    <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="checkouts" fill="#1976d2" name="Check-outs" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="returns" fill="#2e7d32" name="Returns" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </Paper>
          </Grid>
        </Grid>

        {/* Books table */}
        <Paper sx={{ borderRadius: 2, boxShadow: "0 2px 8px rgba(0,0,0,0.06)", overflow: "hidden" }}>
          <Box
            sx={{
              p: 2,
              display: "flex",
              flexWrap: "wrap",
              gap: 2,
              alignItems: "center",
              borderBottom: "1px solid",
              borderColor: "divider",
              bgcolor: "grey.50",
            }}
          >
            <TextField
              size="small"
              placeholder="Search title, author, category, ISBN..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(0); }}
              sx={{ minWidth: 240 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon color="action" />
                  </InputAdornment>
                ),
              }}
            />
            <FormControl size="small" sx={{ minWidth: 140 }}>
              <InputLabel id="status-filter">Status</InputLabel>
              <Select
                labelId="status-filter"
                value={statusFilter}
                label="Status"
                onChange={(e: SelectChangeEvent) => { setStatusFilter(e.target.value); setPage(0); }}
              >
                <MenuItem value="all">All</MenuItem>
                <MenuItem value="available">Available</MenuItem>
                <MenuItem value="checked_out">Checked Out</MenuItem>
              </Select>
            </FormControl>
            <FormControl size="small" sx={{ minWidth: 140 }}>
              <InputLabel id="category-filter">Category</InputLabel>
              <Select
                labelId="category-filter"
                value={categoryFilter}
                label="Category"
                onChange={(e: SelectChangeEvent) => { setCategoryFilter(e.target.value); setPage(0); }}
              >
                <MenuItem value="all">All</MenuItem>
                {categories.map((c) => (
                  <MenuItem key={c} value={c}>{c}</MenuItem>
                ))}
              </Select>
            </FormControl>
            {hasActiveFilters && (
              <Button
                size="small"
                startIcon={<FilterListIcon />}
                onClick={clearFilters}
              >
                Clear filters
              </Button>
            )}
            <Box sx={{ flexGrow: 1 }} />
            {isAdmin && (
              <>
                <Button
                  variant="outlined"
                  size="medium"
                  startIcon={<FileDownloadIcon />}
                  onClick={handleExportCsv}
                  disabled={sortedBooks.length === 0}
                >
                  Export CSV
                </Button>
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => setAddDialogOpen(true)}
                >
                  Add Book
                </Button>
              </>
            )}
          </Box>
          {loading ? (
            <Box sx={{ py: 4, display: "flex", justifyContent: "center" }}>
              <CircularProgress />
            </Box>
          ) : (
            <>
              <TableContainer>
                <Table size="medium" stickyHeader>
                  <TableHead>
                    <TableRow sx={{ bgcolor: "grey.50" }}>
                      <TableCell sortDirection={orderBy === "title" ? order : false}>
                        <TableSortLabel
                          active={orderBy === "title"}
                          direction={orderBy === "title" ? order : "asc"}
                          onClick={() => handleSort("title")}
                        >
                          Title
                        </TableSortLabel>
                      </TableCell>
                      <TableCell sortDirection={orderBy === "author" ? order : false}>
                        <TableSortLabel
                          active={orderBy === "author"}
                          direction={orderBy === "author" ? order : "asc"}
                          onClick={() => handleSort("author")}
                        >
                          Author
                        </TableSortLabel>
                      </TableCell>
                      <TableCell sortDirection={orderBy === "category" ? order : false}>
                        <TableSortLabel
                          active={orderBy === "category"}
                          direction={orderBy === "category" ? order : "asc"}
                          onClick={() => handleSort("category")}
                        >
                          Category
                        </TableSortLabel>
                      </TableCell>
                      <TableCell sortDirection={orderBy === "status" ? order : false}>
                        <TableSortLabel
                          active={orderBy === "status"}
                          direction={orderBy === "status" ? order : "asc"}
                          onClick={() => handleSort("status")}
                        >
                          Status
                        </TableSortLabel>
                      </TableCell>
                      <TableCell sortDirection={orderBy === "dueDate" ? order : false}>
                        <TableSortLabel
                          active={orderBy === "dueDate"}
                          direction={orderBy === "dueDate" ? order : "asc"}
                          onClick={() => handleSort("dueDate")}
                        >
                          Due Date
                        </TableSortLabel>
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Borrowed By</TableCell>
                      {isAdmin && (
                        <TableCell align="right" sx={{ fontWeight: 600 }}>
                          Actions
                        </TableCell>
                      )}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {paginatedBooks.map((book) => (
                      <TableRow key={book.id} hover>
                        <TableCell>{book.title}</TableCell>
                        <TableCell>{book.author}</TableCell>
                        <TableCell>{book.category}</TableCell>
                        <TableCell>
                          <Chip
                            label={book.status === "available" ? "Available" : "Checked Out"}
                            size="small"
                            color={book.status === "available" ? "success" : "warning"}
                            variant="outlined"
                          />
                        </TableCell>
                        <TableCell>{book.dueDate ?? "—"}</TableCell>
                        <TableCell>
                          {book.status === "checked_out"
                            ? [book.borrowedBy, book.borrowedByPhone].filter(Boolean).join(" · ") || "—"
                            : "—"}
                        </TableCell>
                        {isAdmin && (
                          <TableCell align="right">
                            {book.status === "available" ? (
                              <IconButton
                                size="small"
                                color="primary"
                                title="Check out"
                                onClick={() => handleCheckOutOpen(book)}
                              >
                                <ExitToAppIcon fontSize="small" />
                              </IconButton>
                            ) : (
                              <IconButton
                                size="small"
                                color="success"
                                title="Check in"
                                onClick={() => handleCheckIn(book)}
                              >
                                <LoginIcon fontSize="small" />
                              </IconButton>
                            )}
                            <IconButton
                              size="small"
                              title="Edit"
                              onClick={() => handleEditOpen(book)}
                            >
                              <EditIcon fontSize="small" />
                            </IconButton>
                            <IconButton
                              size="small"
                              color="error"
                              title="Delete"
                              onClick={() => handleDelete(book.id)}
                            >
                              <DeleteOutlineIcon fontSize="small" />
                            </IconButton>
                          </TableCell>
                        )}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
              {filteredBooks.length === 0 ? (
                <Box sx={{ py: 4, textAlign: "center", color: "text.secondary" }}>
                  <Typography>{books.length === 0 ? "No books yet." : "No books match your filters."}</Typography>
                </Box>
              ) : (
                <TablePagination
                  component="div"
                  count={filteredBooks.length}
                  page={page}
                  onPageChange={handleChangePage}
                  rowsPerPage={rowsPerPage}
                  onRowsPerPageChange={handleChangeRowsPerPage}
                  rowsPerPageOptions={[5, 10, 25, 50, 100]}
                  labelRowsPerPage="Rows per page:"
                  showFirstButton
                  showLastButton
                />
              )}
            </>
          )}
        </Paper>
      </Box>

      <Dialog open={addDialogOpen} onClose={() => setAddDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add Book</DialogTitle>
        <DialogContent>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2, pt: 1 }}>
            <TextField
              label="Title"
              required
              value={newBook.title}
              onChange={(e) => setNewBook((p) => ({ ...p, title: e.target.value }))}
            />
            <TextField
              label="Author"
              required
              value={newBook.author}
              onChange={(e) => setNewBook((p) => ({ ...p, author: e.target.value }))}
            />
            <TextField
              label="ISBN"
              value={newBook.isbn}
              onChange={(e) => setNewBook((p) => ({ ...p, isbn: e.target.value }))}
            />
            <TextField
              label="Category"
              value={newBook.category}
              onChange={(e) => setNewBook((p) => ({ ...p, category: e.target.value }))}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setAddDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleAddBook} disabled={!newBook.title.trim() || !newBook.author.trim()}>
            Add
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={checkoutDialogOpen}
        onClose={() => { setCheckoutDialogOpen(false); setCheckoutBook(null); }}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Check out book{checkoutBook ? `: ${checkoutBook.title}` : ""}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2, pt: 1 }}>
            <TextField
              label="Borrower name"
              required
              value={checkoutForm.borrowedBy}
              onChange={(e) => setCheckoutForm((p) => ({ ...p, borrowedBy: e.target.value }))}
              placeholder="Full name"
            />
            <TextField
              label="Phone number"
              required
              value={checkoutForm.borrowedByPhone}
              onChange={(e) => setCheckoutForm((p) => ({ ...p, borrowedByPhone: e.target.value }))}
              placeholder="e.g. +1 234 567 8900"
            />
            <TextField
              label="Due date"
              type="date"
              value={checkoutForm.dueDate}
              onChange={(e) => setCheckoutForm((p) => ({ ...p, dueDate: e.target.value }))}
              InputLabelProps={{ shrink: true }}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => { setCheckoutDialogOpen(false); setCheckoutBook(null); }}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleCheckOutSubmit}
            disabled={!checkoutForm.borrowedBy.trim() || !checkoutForm.borrowedByPhone.trim()}
          >
            Check out
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={editDialogOpen}
        onClose={() => { setEditDialogOpen(false); setEditingBook(null); }}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Edit Book</DialogTitle>
        <DialogContent>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2, pt: 1 }}>
            <TextField
              label="Title"
              required
              value={editForm.title}
              onChange={(e) => setEditForm((p) => ({ ...p, title: e.target.value }))}
            />
            <TextField
              label="Author"
              required
              value={editForm.author}
              onChange={(e) => setEditForm((p) => ({ ...p, author: e.target.value }))}
            />
            <TextField
              label="ISBN"
              value={editForm.isbn}
              onChange={(e) => setEditForm((p) => ({ ...p, isbn: e.target.value }))}
            />
            <TextField
              label="Category"
              value={editForm.category}
              onChange={(e) => setEditForm((p) => ({ ...p, category: e.target.value }))}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => { setEditDialogOpen(false); setEditingBook(null); }}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleEditSave}
            disabled={!editForm.title.trim() || !editForm.author.trim()}
          >
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
