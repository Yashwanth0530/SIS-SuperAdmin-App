const USE_MOCK = true;

// LOGIN
export const superAdminLogin = async (email, password) => {
  if (USE_MOCK) {
    return {
      data: {
        token: "mock-superadmin-token",
        name: "Super Admin",
        role: "SUPERADMIN",
      },
    };
  }

  // later
  // return api.post("/auth/superadmin/login", { email, password });
};

// DASHBOARD STATS
export const getSuperAdminStats = async () => {
  if (USE_MOCK) {
    const approved = mockRequests.filter((r) => r.status === "Approved").length;
    const pending = mockRequests.filter((r) => r.status === "Pending").length;
    const rejected = mockRequests.filter((r) => r.status === "Rejected").length;
    const total = mockRequests.length;
    return { data: { approved, pending, rejected, total } };
  }

  // later
  // return api.get("/superadmin/stats");
};

// ---------- MOCK COLLEGE REQUESTS (MODULE LEVEL) ----------

let mockRequests = [
  {
    id: 1,
    collegeName: "ABC Engineering College",
    adminEmail: "admin@abc.edu",
    description: "Engineering college",
    website: "abc.edu",
    status: "Pending",
  },
  {
    id: 2,
    collegeName: "XYZ Medical College",
    adminEmail: "contact@xyz.edu",
    description: "Medical college",
    website: "xyz.edu",
    status: "Approved",
  },
  {
    id: 3,
    collegeName: "Sunrise Arts & Science",
    adminEmail: "hello@sunrise.edu",
    description: "Liberal arts and science programs",
    website: "sunrise.edu",
    status: "Pending",
  },
  {
    id: 4,
    collegeName: "Greenfield Business School",
    adminEmail: "admin@greenfield.edu",
    description: "MBA and BBA programs",
    website: "greenfield.edu",
    status: "Approved",
  },
  {
    id: 5,
    collegeName: "Riverdale Law College",
    adminEmail: "law@riverdale.edu",
    description: "Law and legal studies",
    website: "riverdale.edu",
    status: "Pending",
  },
  {
    id: 6,
    collegeName: "Northbridge Polytechnic",
    adminEmail: "info@northbridge.edu",
    description: "Diploma and vocational training",
    website: "northbridge.edu",
    status: "Rejected",
  },
  {
    id: 7,
    collegeName: "Lakeside College of Design",
    adminEmail: "design@lakeside.edu",
    description: "Design and creative arts",
    website: "lakeside.edu",
    status: "Approved",
  },
  {
    id: 8,
    collegeName: "Hillcrest Nursing Institute",
    adminEmail: "nursing@hillcrest.edu",
    description: "Nursing and healthcare programs",
    website: "hillcrest.edu",
    status: "Rejected",
  },
  {
    id: 9,
    collegeName: "Metro City Tech",
    adminEmail: "support@metrocity.edu",
    description: "Technology and IT degrees",
    website: "metrocity.edu",
    status: "Approved",
  },
  {
    id: 10,
    collegeName: "Evergreen Agriculture College",
    adminEmail: "agri@evergreen.edu",
    description: "Agriculture and food sciences",
    website: "evergreen.edu",
    status: "Pending",
  },
  {
    id: 11,
    collegeName: "Coastal Maritime Academy",
    adminEmail: "marine@coastal.edu",
    description: "Maritime and nautical studies",
    website: "coastal.edu",
    status: "Approved",
  },
  {
    id: 12,
    collegeName: "Silver Oak Pharmacy College",
    adminEmail: "pharma@silveroak.edu",
    description: "Pharmacy and pharmaceutical sciences",
    website: "silveroak.edu",
    status: "Pending",
  },
];

export const getCollegeRequests = async () => {
  return { data: mockRequests };
};

export const approveCollege = async (id) => {
  mockRequests = mockRequests.map((r) =>
    r.id === id ? { ...r, status: "Approved" } : r
  );
};

export const rejectCollege = async (id) => {
  mockRequests = mockRequests.map((r) =>
    r.id === id ? { ...r, status: "Rejected" } : r
  );
};

export const deleteCollege = async (id) => {
  mockRequests = mockRequests.filter((r) => r.id !== id);
};
