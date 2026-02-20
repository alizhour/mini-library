"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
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
  Tooltip,
  Badge,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import DashboardIcon from "@mui/icons-material/Dashboard";
import Inventory2Icon from "@mui/icons-material/Inventory2";
import SearchIcon from "@mui/icons-material/Search";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import AddShoppingCartIcon from "@mui/icons-material/AddShoppingCart";
import FilterListIcon from "@mui/icons-material/FilterList";
import LogoutIcon from "@mui/icons-material/Logout";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import {
  PieChart,
  Pie,
  Cell,
  Legend,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
} from "recharts";
import type { InventoryItem, InventoryStatus } from "@/types/inventory";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  fetchInventory,
  fetchInventoryStats,
  fetchReorderSuggestions,
  createInventoryItem,
  updateInventoryItem,
  deleteInventoryItem,
  restockInventoryItem,
  clearInventoryError,
} from "@/store/slices/inventorySlice";
import { logout } from "@/store/slices/authSlice";
import { selectUserRole } from "@/store/selectors/authSelectors";

const DRAWER_WIDTH = 260;

const STAT_CARDS = [
  { key: "totalItems" as const, label: "Total Items", color: "#1976d2" },
  { key: "inStock" as const, label: "In Stock", color: "#2e7d32" },
  { key: "lowStock" as const, label: "Low Stock", color: "#ed6c02" },
  { key: "ordered" as const, label: "Ordered", color: "#0288d1" },
  { key: "discontinued" as const, label: "Discontinued", color: "#757575" },
];

const STATUS_LABELS: Record<InventoryStatus, string> = {
  in_stock: "In stock",
  low_stock: "Low stock",
  ordered: "Ordered",
  discontinued: "Discontinued",
};

const STATUS_COLORS: Record<InventoryStatus, "success" | "warning" | "info" | "default"> = {
  in_stock: "success",
  low_stock: "warning",
  ordered: "info",
  discontinued: "default",
};

type SortColumn = "name" | "category" | "quantity" | "status" | "updatedAt";

function downloadCsv(rows: InventoryItem[]) {
  const headers = [
    "Name",
    "SKU",
    "Category",
    "Quantity",
    "Unit",
    "Status",
    "Low stock threshold",
    "Updated",
  ];
  const escape = (v: string | number) =>
    String(v).includes(",") || String(v).includes('"')
      ? `"${String(v).replace(/"/g, '""')}"`
      : String(v);
  const line = (i: InventoryItem) =>
    [
      i.name,
      i.sku ?? "",
      i.category,
      i.quantity,
      i.unit ?? "units",
      STATUS_LABELS[i.status],
      i.lowStockThreshold,
      i.updatedAt?.slice(0, 10) ?? "",
    ]
      .map(escape)
      .join(",");
  const csv = [headers.join(","), ...rows.map(line)].join("\r\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `inventory-export-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function InventoryPage() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const dispatch = useAppDispatch();
  const router = useRouter();
  const userRole = useAppSelector(selectUserRole);
  const isAdmin = userRole === "admin";
  const {
    items,
    stats,
    reorderSuggestions,
    loading,
    statsLoading,
    suggestionsLoading,
    error,
  } = useAppSelector((s) => s.inventory);

  const [drawerOpen, setDrawerOpen] = useState(!isMobile);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [orderBy, setOrderBy] = useState<SortColumn>("name");
  const [order, setOrder] = useState<"asc" | "desc">("asc");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [editForm, setEditForm] = useState({
    name: "",
    quantity: 0,
    category: "",
    status: "in_stock" as InventoryStatus,
    lowStockThreshold: 10,
    sku: "",
    description: "",
    unit: "units",
  });
  const [newItem, setNewItem] = useState({
    name: "",
    quantity: 0,
    category: "Electronics",
    status: "in_stock" as InventoryStatus,
    lowStockThreshold: 10,
    sku: "",
    description: "",
    unit: "units",
  });
  const [restockDialogOpen, setRestockDialogOpen] = useState(false);
  const [restockItem, setRestockItem] = useState<InventoryItem | null>(null);
  const [restockQuantity, setRestockQuantity] = useState(1);
  const [restockDate, setRestockDate] = useState("");

  useEffect(() => {
    void dispatch(fetchInventory());
    void dispatch(fetchInventoryStats());
    void dispatch(fetchReorderSuggestions());
  }, [dispatch]);

  const categories = useMemo(() => {
    const set = new Set(items.map((i) => i.category).filter(Boolean));
    return Array.from(set).sort();
  }, [items]);

  const filteredItems = useMemo(() => {
    let list = items;
    const q = search.toLowerCase().trim();
    if (q) {
      list = list.filter(
        (i) =>
          i.name.toLowerCase().includes(q) ||
          (i.sku ?? "").toLowerCase().includes(q) ||
          i.category.toLowerCase().includes(q) ||
          (i.description ?? "").toLowerCase().includes(q)
      );
    }
    if (statusFilter !== "all") {
      list = list.filter((i) => i.status === statusFilter);
    }
    if (categoryFilter !== "all") {
      list = list.filter((i) => i.category === categoryFilter);
    }
    return list;
  }, [items, search, statusFilter, categoryFilter]);

  const sortedItems = useMemo(() => {
    return [...filteredItems].sort((a, b) => {
      let cmp = 0;
      switch (orderBy) {
        case "name":
          cmp = a.name.localeCompare(b.name);
          break;
        case "category":
          cmp = a.category.localeCompare(b.category);
          break;
        case "quantity":
          cmp = a.quantity - b.quantity;
          break;
        case "status":
          cmp = a.status.localeCompare(b.status);
          break;
        case "updatedAt":
          cmp = (a.updatedAt ?? "").localeCompare(b.updatedAt ?? "");
          break;
        default:
          return 0;
      }
      return order === "asc" ? cmp : -cmp;
    });
  }, [filteredItems, orderBy, order]);

  const paginatedItems = useMemo(() => {
    const start = page * rowsPerPage;
    return sortedItems.slice(start, start + rowsPerPage);
  }, [sortedItems, page, rowsPerPage]);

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

  const handleExportCsv = () => downloadCsv(sortedItems);
  const hasActiveFilters =
    statusFilter !== "all" || categoryFilter !== "all" || search.trim() !== "";
  const clearFilters = () => {
    setSearch("");
    setStatusFilter("all");
    setCategoryFilter("all");
    setPage(0);
  };

  const handleAddItem = () => {
    if (!newItem.name.trim() || newItem.category.trim() === "") return;
    void dispatch(
      createInventoryItem({
        name: newItem.name.trim(),
        quantity: newItem.quantity,
        category: newItem.category.trim(),
        status: newItem.status,
        lowStockThreshold: newItem.lowStockThreshold,
        sku: newItem.sku.trim() || undefined,
        description: newItem.description.trim() || undefined,
        unit: newItem.unit.trim() || undefined,
      })
    ).then(() => {
      void dispatch(fetchInventoryStats());
      void dispatch(fetchReorderSuggestions());
    });
    setNewItem({
      name: "",
      quantity: 0,
      category: "Electronics",
      status: "in_stock",
      lowStockThreshold: 10,
      sku: "",
      description: "",
      unit: "units",
    });
    setAddDialogOpen(false);
  };

  const handleEditOpen = (item: InventoryItem) => {
    setEditingItem(item);
    setEditForm({
      name: item.name,
      quantity: item.quantity,
      category: item.category,
      status: item.status,
      lowStockThreshold: item.lowStockThreshold,
      sku: item.sku ?? "",
      description: item.description ?? "",
      unit: item.unit ?? "units",
    });
    setEditDialogOpen(true);
  };

  const handleEditSave = () => {
    if (!editingItem || !editForm.name.trim() || !editForm.category.trim())
      return;
    void dispatch(
      updateInventoryItem({
        id: editingItem.id,
        dto: {
          name: editForm.name.trim(),
          quantity: editForm.quantity,
          category: editForm.category.trim(),
          status: editForm.status,
          lowStockThreshold: editForm.lowStockThreshold,
          sku: editForm.sku.trim() || undefined,
          description: editForm.description.trim() || undefined,
          unit: editForm.unit.trim() || undefined,
        },
      })
    ).then(() => {
      void dispatch(fetchInventoryStats());
      void dispatch(fetchReorderSuggestions());
      setEditDialogOpen(false);
      setEditingItem(null);
    });
  };

  const handleDelete = (id: string) =>
    void dispatch(deleteInventoryItem(id)).then(() => {
      void dispatch(fetchInventoryStats());
      void dispatch(fetchReorderSuggestions());
    });

  const handleRestockOpen = (item: InventoryItem, suggestedQty?: number) => {
    setRestockItem(item);
    setRestockQuantity(suggestedQty ?? 1);
    const today = new Date().toISOString().slice(0, 10);
    setRestockDate(today);
    setRestockDialogOpen(true);
  };

  const handleRestockClose = () => {
    setRestockDialogOpen(false);
    setRestockItem(null);
    setRestockQuantity(1);
    setRestockDate("");
  };

  const handleRestockSubmit = () => {
    if (!restockItem || restockQuantity < 1) return;
    void dispatch(
      restockInventoryItem({
        id: restockItem.id,
        body: {
          quantityToAdd: restockQuantity,
          lastRestocked: restockDate.trim() || undefined,
        },
      })
    ).then(() => {
      void dispatch(fetchInventoryStats());
      void dispatch(fetchReorderSuggestions());
      handleRestockClose();
    });
  };

  const drawer = (
    <Box sx={{ pt: 2, pb: 2 }}>
      <Typography variant="h6" sx={{ px: 2, mb: 1, fontWeight: 600 }}>
        Aspire
      </Typography>
      <List>
        <ListItemButton component={Link} href="/">
          <ListItemIcon>
            <DashboardIcon />
          </ListItemIcon>
          <ListItemText primary="Library" />
        </ListItemButton>
        <ListItemButton selected component={Link} href="/inventory">
          <ListItemIcon>
            <Badge badgeContent={reorderSuggestions.length} color="error" max={99}>
              <Inventory2Icon />
            </Badge>
          </ListItemIcon>
          <ListItemText
            primary="Inventory"
            secondary={
              reorderSuggestions.length > 0
                ? `${reorderSuggestions.length} need attention`
                : undefined
            }
          />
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
          <Typography
            variant="h6"
            component="div"
            sx={{ flexGrow: 1, fontWeight: 600 }}
          >
            Inventory Management
          </Typography>
          <IconButton
            color="inherit"
            onClick={() => {
              dispatch(logout());
              router.push("/login");
            }}
            title="Log out"
            aria-label="Log out"
          >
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
          <Alert
            severity="error"
            onClose={() => dispatch(clearInventoryError())}
            sx={{ mb: 2 }}
          >
            {error}
          </Alert>
        )}

        {/* Stats */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          {STAT_CARDS.map(({ key, label, color }) => (
            <Grid size={{ xs: 6, md: 2.4 }} key={key}>
              <Card
                sx={{
                  borderRadius: 2,
                  boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
                }}
              >
                <CardContent>
                  <Typography
                    color="text.secondary"
                    variant="body2"
                    gutterBottom
                  >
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

        {/* AI Reorder suggestions */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid size={{ xs: 12, md: 6 }}>
            <Paper
              sx={{
                p: 2,
                borderRadius: 2,
                boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
              }}
            >
              <Typography
                variant="subtitle1"
                fontWeight={600}
                gutterBottom
                sx={{ display: "flex", alignItems: "center", gap: 0.5 }}
              >
                <AutoAwesomeIcon color="primary" fontSize="small" />
                AI Reorder Suggestions
              </Typography>
              {suggestionsLoading ? (
                <Box
                  sx={{
                    height: 160,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <CircularProgress />
                </Box>
              ) : reorderSuggestions.length === 0 ? (
                <Typography color="text.secondary" variant="body2" sx={{ py: 2 }}>
                  No reorder suggestions. All items are adequately stocked.
                </Typography>
              ) : (
                <Box component="ul" sx={{ m: 0, pl: 2.5, "& li": { py: 0.5 } }}>
                  {reorderSuggestions.slice(0, 5).map((s) => {
                    const item = items.find((i) => i.id === s.itemId);
                    return (
                      <li key={s.itemId}>
                        <Box sx={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 0.5 }}>
                          <Typography variant="body2" component="span">
                            <strong>{s.name}</strong> — {s.reason}. Current:{" "}
                            {s.currentQuantity}, suggest order:{" "}
                            {s.suggestedOrderQuantity}{" "}
                            <Chip
                              label={s.priority}
                              size="small"
                              color={
                                s.priority === "high"
                                  ? "error"
                                  : s.priority === "medium"
                                    ? "warning"
                                    : "default"
                              }
                              sx={{ ml: 0.5 }}
                            />
                          </Typography>
                          {isAdmin && item && (
                            <Button
                              size="small"
                              variant="outlined"
                              startIcon={<AddShoppingCartIcon />}
                              onClick={() => handleRestockOpen(item, s.suggestedOrderQuantity)}
                            >
                              Restock
                            </Button>
                          )}
                        </Box>
                      </li>
                    );
                  })}
                </Box>
              )}
            </Paper>
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Paper
              sx={{
                p: 2,
                borderRadius: 2,
                boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
              }}
            >
              <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                By Category
              </Typography>
              {statsLoading || !stats?.byCategory?.length ? (
                <Box
                  sx={{
                    height: 220,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <CircularProgress />
                </Box>
              ) : (
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie
                      data={stats.byCategory}
                      dataKey="count"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={70}
                      label={false}
                    >
                      {stats.byCategory.map((entry, i) => (
                        <Cell key={i} fill={entry.fill} />
                      ))}
                    </Pie>
                    <RechartsTooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </Paper>
          </Grid>
        </Grid>

        {/* Table */}
        <Paper
          sx={{
            borderRadius: 2,
            boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
            overflow: "hidden",
          }}
        >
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
              placeholder="Search name, SKU, category..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(0);
              }}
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
                onChange={(e: SelectChangeEvent) => {
                  setStatusFilter(e.target.value);
                  setPage(0);
                }}
              >
                <MenuItem value="all">All</MenuItem>
                <MenuItem value="in_stock">In stock</MenuItem>
                <MenuItem value="low_stock">Low stock</MenuItem>
                <MenuItem value="ordered">Ordered</MenuItem>
                <MenuItem value="discontinued">Discontinued</MenuItem>
              </Select>
            </FormControl>
            <FormControl size="small" sx={{ minWidth: 140 }}>
              <InputLabel id="category-filter">Category</InputLabel>
              <Select
                labelId="category-filter"
                value={categoryFilter}
                label="Category"
                onChange={(e: SelectChangeEvent) => {
                  setCategoryFilter(e.target.value);
                  setPage(0);
                }}
              >
                <MenuItem value="all">All</MenuItem>
                {categories.map((c) => (
                  <MenuItem key={c} value={c}>
                    {c}
                  </MenuItem>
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
                  onClick={handleExportCsv}
                  disabled={sortedItems.length === 0}
                >
                  Export CSV
                </Button>
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => setAddDialogOpen(true)}
                >
                  Add Item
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
                      <TableCell
                        sortDirection={orderBy === "name" ? order : false}
                      >
                        <TableSortLabel
                          active={orderBy === "name"}
                          direction={orderBy === "name" ? order : "asc"}
                          onClick={() => handleSort("name")}
                        >
                          Name
                        </TableSortLabel>
                      </TableCell>
                      <TableCell>SKU</TableCell>
                      <TableCell
                        sortDirection={orderBy === "category" ? order : false}
                      >
                        <TableSortLabel
                          active={orderBy === "category"}
                          direction={orderBy === "category" ? order : "asc"}
                          onClick={() => handleSort("category")}
                        >
                          Category
                        </TableSortLabel>
                      </TableCell>
                      <TableCell
                        sortDirection={orderBy === "quantity" ? order : false}
                      >
                        <TableSortLabel
                          active={orderBy === "quantity"}
                          direction={orderBy === "quantity" ? order : "asc"}
                          onClick={() => handleSort("quantity")}
                        >
                          Qty
                        </TableSortLabel>
                      </TableCell>
                      <TableCell
                        sortDirection={orderBy === "status" ? order : false}
                      >
                        <TableSortLabel
                          active={orderBy === "status"}
                          direction={orderBy === "status" ? order : "asc"}
                          onClick={() => handleSort("status")}
                        >
                          Status
                        </TableSortLabel>
                      </TableCell>
                      <TableCell>Threshold</TableCell>
                      {isAdmin && (
                        <TableCell align="right" sx={{ fontWeight: 600 }}>
                          Actions
                        </TableCell>
                      )}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {paginatedItems.map((item) => (
                      <TableRow key={item.id} hover>
                        <TableCell>{item.name}</TableCell>
                        <TableCell>{item.sku ?? "—"}</TableCell>
                        <TableCell>{item.category}</TableCell>
                        <TableCell>
                          {item.quantity} {item.unit ?? "units"}
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={STATUS_LABELS[item.status]}
                            size="small"
                            color={STATUS_COLORS[item.status]}
                            variant="outlined"
                          />
                        </TableCell>
                        <TableCell>{item.lowStockThreshold}</TableCell>
                        {isAdmin && (
                          <TableCell align="right">
                            {item.status !== "discontinued" && (
                              <Tooltip title="Restock">
                                <IconButton
                                  size="small"
                                  color="primary"
                                  onClick={() => handleRestockOpen(item)}
                                >
                                  <AddShoppingCartIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            )}
                            <Tooltip title="Edit">
                              <IconButton
                                size="small"
                                onClick={() => handleEditOpen(item)}
                              >
                                <EditIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Delete">
                              <IconButton
                                size="small"
                                color="error"
                                onClick={() => handleDelete(item.id)}
                              >
                                <DeleteOutlineIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </TableCell>
                        )}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
              {filteredItems.length === 0 ? (
                <Box
                  sx={{
                    py: 4,
                    textAlign: "center",
                    color: "text.secondary",
                  }}
                >
                  <Typography>
                    {items.length === 0
                      ? "No inventory items yet."
                      : "No items match your filters."}
                  </Typography>
                </Box>
              ) : (
                <TablePagination
                  component="div"
                  count={filteredItems.length}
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

      {/* Add dialog */}
      <Dialog
        open={addDialogOpen}
        onClose={() => setAddDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Add inventory item</DialogTitle>
        <DialogContent>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2, pt: 1 }}>
            <TextField
              label="Name"
              required
              value={newItem.name}
              onChange={(e) =>
                setNewItem((p) => ({ ...p, name: e.target.value }))
              }
            />
            <TextField
              label="SKU"
              value={newItem.sku}
              onChange={(e) =>
                setNewItem((p) => ({ ...p, sku: e.target.value }))
              }
            />
            <TextField
              label="Category"
              required
              value={newItem.category}
              onChange={(e) =>
                setNewItem((p) => ({ ...p, category: e.target.value }))
              }
            />
            <TextField
              label="Quantity"
              type="number"
              inputProps={{ min: 0 }}
              value={newItem.quantity}
              onChange={(e) =>
                setNewItem((p) => ({
                  ...p,
                  quantity: parseInt(e.target.value, 10) || 0,
                }))
              }
            />
            <TextField
              label="Low stock threshold"
              type="number"
              inputProps={{ min: 0 }}
              value={newItem.lowStockThreshold}
              onChange={(e) =>
                setNewItem((p) => ({
                  ...p,
                  lowStockThreshold: parseInt(e.target.value, 10) || 0,
                }))
              }
            />
            <FormControl fullWidth>
              <InputLabel id="new-status">Status</InputLabel>
              <Select
                labelId="new-status"
                value={newItem.status}
                label="Status"
                onChange={(e: SelectChangeEvent) =>
                  setNewItem((p) => ({
                    ...p,
                    status: e.target.value as InventoryStatus,
                  }))
                }
              >
                <MenuItem value="in_stock">In stock</MenuItem>
                <MenuItem value="low_stock">Low stock</MenuItem>
                <MenuItem value="ordered">Ordered</MenuItem>
                <MenuItem value="discontinued">Discontinued</MenuItem>
              </Select>
            </FormControl>
            <TextField
              label="Unit"
              value={newItem.unit}
              onChange={(e) =>
                setNewItem((p) => ({ ...p, unit: e.target.value }))
              }
            />
            <TextField
              label="Description"
              multiline
              rows={2}
              value={newItem.description}
              onChange={(e) =>
                setNewItem((p) => ({ ...p, description: e.target.value }))
              }
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setAddDialogOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleAddItem}
            disabled={!newItem.name.trim() || !newItem.category.trim()}
          >
            Add
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit dialog */}
      <Dialog
        open={editDialogOpen}
        onClose={() => {
          setEditDialogOpen(false);
          setEditingItem(null);
        }}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Edit item</DialogTitle>
        <DialogContent>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2, pt: 1 }}>
            <TextField
              label="Name"
              required
              value={editForm.name}
              onChange={(e) =>
                setEditForm((p) => ({ ...p, name: e.target.value }))
              }
            />
            <TextField
              label="SKU"
              value={editForm.sku}
              onChange={(e) =>
                setEditForm((p) => ({ ...p, sku: e.target.value }))
              }
            />
            <TextField
              label="Category"
              required
              value={editForm.category}
              onChange={(e) =>
                setEditForm((p) => ({ ...p, category: e.target.value }))
              }
            />
            <TextField
              label="Quantity"
              type="number"
              inputProps={{ min: 0 }}
              value={editForm.quantity}
              onChange={(e) =>
                setEditForm((p) => ({
                  ...p,
                  quantity: parseInt(e.target.value, 10) || 0,
                }))
              }
            />
            <TextField
              label="Low stock threshold"
              type="number"
              inputProps={{ min: 0 }}
              value={editForm.lowStockThreshold}
              onChange={(e) =>
                setEditForm((p) => ({
                  ...p,
                  lowStockThreshold: parseInt(e.target.value, 10) || 0,
                }))
              }
            />
            <FormControl fullWidth>
              <InputLabel id="edit-status">Status</InputLabel>
              <Select
                labelId="edit-status"
                value={editForm.status}
                label="Status"
                onChange={(e: SelectChangeEvent) =>
                  setEditForm((p) => ({
                    ...p,
                    status: e.target.value as InventoryStatus,
                  }))
                }
              >
                <MenuItem value="in_stock">In stock</MenuItem>
                <MenuItem value="low_stock">Low stock</MenuItem>
                <MenuItem value="ordered">Ordered</MenuItem>
                <MenuItem value="discontinued">Discontinued</MenuItem>
              </Select>
            </FormControl>
            <TextField
              label="Unit"
              value={editForm.unit}
              onChange={(e) =>
                setEditForm((p) => ({ ...p, unit: e.target.value }))
              }
            />
            <TextField
              label="Description"
              multiline
              rows={2}
              value={editForm.description}
              onChange={(e) =>
                setEditForm((p) => ({ ...p, description: e.target.value }))
              }
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={() => {
              setEditDialogOpen(false);
              setEditingItem(null);
            }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleEditSave}
            disabled={!editForm.name.trim() || !editForm.category.trim()}
          >
            Save
          </Button>
        </DialogActions>
      </Dialog>

      {/* Restock dialog */}
      <Dialog open={restockDialogOpen} onClose={handleRestockClose} maxWidth="xs" fullWidth>
        <DialogTitle>Restock{restockItem ? `: ${restockItem.name}` : ""}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2, pt: 1 }}>
            <TextField
              label="Quantity to add"
              type="number"
              inputProps={{ min: 1 }}
              value={restockQuantity}
              onChange={(e) =>
                setRestockQuantity(Math.max(1, parseInt(e.target.value, 10) || 0))
              }
            />
            <TextField
              label="Restock date"
              type="date"
              value={restockDate}
              onChange={(e) => setRestockDate(e.target.value)}
              InputLabelProps={{ shrink: true }}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={handleRestockClose}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleRestockSubmit}
            disabled={restockQuantity < 1}
          >
            Restock
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
