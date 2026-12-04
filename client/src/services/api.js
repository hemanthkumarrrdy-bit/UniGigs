import insforge from '../lib/insforge';
import { DEFAULT_CATEGORIES, sortCategories } from '../constants/categories';
import { DEFAULT_SKILLS, DEFAULT_PROJECTS } from '../constants/catalog';

// Format InsForge error like Axios response error so existing UI error handlers work seamlessly
function makeApiError(message, status = 400) {
  const err = new Error(message || 'Request failed');
  err.response = { status, data: { success: false, message: err.message } };
  return err;
}

async function requireAuthUserId() {
  const { data, error } = await insforge.auth.getCurrentUser();
  if (error || !data?.user?.id) {
    throw makeApiError('Authentication required. Please log in.', 401);
  }
  return data.user.id;
}

async function getProfileMap(userIds) {
  const unique = [...new Set((userIds || []).filter(Boolean))];
  if (!unique.length) return {};
  const { data } = await insforge.database
    .from('public_user_profiles')
    .select('id, full_name, role, avatar_url, is_verified, status')
    .in('id', unique);
  const map = {};
  (data || []).forEach((u) => { map[u.id] = u; });
  return map;
}

async function enrichProjects(projects) {
  if (!projects || !projects.length) return [];
  const projIds = projects.map((p) => p.id);
  const clientIds = projects.map((p) => p.client_id).filter(Boolean);

  const [{ data: cats }, { data: psRows }, profileMap, { data: cpRows }] = await Promise.all([
    insforge.database.from('categories').select('id, name, slug, icon'),
    insforge.database.from('project_skills').select('project_id, skills(id, name, category)').in('project_id', projIds),
    getProfileMap(clientIds),
    clientIds.length
      ? insforge.database.from('client_profiles').select('user_id, company_name').in('user_id', clientIds)
      : Promise.resolve({ data: [] })
  ]);

  const catMap = {};
  DEFAULT_CATEGORIES.forEach((c) => { catMap[c.id] = c; });
  (cats || []).forEach((c) => { catMap[c.id] = c; });

  const skillMap = {};
  (psRows || []).forEach((ps) => {
    if (!ps.skills) return;
    if (!skillMap[ps.project_id]) skillMap[ps.project_id] = [];
    skillMap[ps.project_id].push(ps.skills);
  });

  const cpMap = {};
  (cpRows || []).forEach((cp) => { cpMap[cp.user_id] = cp; });

  return projects.map((p) => {
    const clientProfile = p.client_id ? cpMap[p.client_id] : null;
    const clientUser = p.client_id ? profileMap[p.client_id] : null;
    return {
      ...p,
      category: catMap[p.category_id] || { id: p.category_id, name: 'General', slug: 'general' },
      skills: skillMap[p.id] || [],
      client: {
        id: p.client_id || 'partner',
        full_name: clientUser?.full_name || p.client_display_name || 'UniGigs Partner',
        company_name: clientProfile?.company_name || p.client_display_name || 'UniGigs Partner Network',
        avatar_url: clientUser?.avatar_url || ''
      }
    };
  });
}

async function enrichApplications(apps) {
  if (!apps || !apps.length) return [];
  const projIds = [...new Set(apps.map((a) => a.project_id).filter(Boolean))];
  const freeIds = [...new Set(apps.map((a) => a.freelancer_id).filter(Boolean))];

  const [{ data: projs }, freeMap, { data: fpRows }] = await Promise.all([
    projIds.length
      ? insforge.database.from('projects').select('id, title, budget, status, client_id').in('id', projIds)
      : Promise.resolve({ data: [] }),
    getProfileMap(freeIds),
    freeIds.length
      ? insforge.database.from('freelancer_profiles').select('user_id, headline, college, average_rating, completed_projects_count').in('user_id', freeIds)
      : Promise.resolve({ data: [] })
  ]);

  const projMap = {};
  (projs || []).forEach((p) => { projMap[p.id] = p; });
  const fpMap = {};
  (fpRows || []).forEach((fp) => { fpMap[fp.user_id] = fp; });

  return apps.map((a) => {
    const u = freeMap[a.freelancer_id] || {};
    const fp = fpMap[a.freelancer_id] || {};
    return {
      ...a,
      project: projMap[a.project_id] || {},
      freelancer: {
        id: a.freelancer_id,
        full_name: u.full_name || 'Student Freelancer',
        avatar_url: u.avatar_url || '',
        headline: fp.headline || '',
        college: fp.college || '',
        average_rating: fp.average_rating ?? 5.0,
        completed_projects_count: fp.completed_projects_count ?? 0
      }
    };
  });
}

async function enrichContracts(contracts) {
  if (!contracts || !contracts.length) return [];
  const cIds = contracts.map((c) => c.id);
  const pIds = [...new Set(contracts.map((c) => c.project_id).filter(Boolean))];
  const userIds = [...new Set(contracts.flatMap((c) => [c.client_id, c.freelancer_id]).filter(Boolean))];

  const [{ data: projs }, userMap, { data: milestones }, { data: submissions }, { data: payments }, { data: reviews }, { data: fpRows }, { data: cpRows }] = await Promise.all([
    pIds.length ? insforge.database.from('projects').select('id, title, description').in('id', pIds) : Promise.resolve({ data: [] }),
    getProfileMap(userIds),
    insforge.database.from('milestones').select('*').in('contract_id', cIds),
    insforge.database.from('submissions').select('*').in('contract_id', cIds).order('created_at', { ascending: false }),
    insforge.database.from('payments').select('*').in('contract_id', cIds),
    insforge.database.from('reviews').select('*').in('contract_id', cIds),
    insforge.database.from('freelancer_profiles').select('user_id, headline').in('user_id', userIds),
    insforge.database.from('client_profiles').select('user_id, company_name').in('user_id', userIds)
  ]);

  const projMap = {};
  (projs || []).forEach((p) => { projMap[p.id] = p; });
  const fpMap = {};
  (fpRows || []).forEach((fp) => { fpMap[fp.user_id] = fp; });
  const cpMap = {};
  (cpRows || []).forEach((cp) => { cpMap[cp.user_id] = cp; });

  return contracts.map((c) => ({
    ...c,
    project: projMap[c.project_id] || { id: c.project_id, title: c.title },
    client: {
      id: c.client_id,
      full_name: userMap[c.client_id]?.full_name || 'Client',
      avatar_url: userMap[c.client_id]?.avatar_url || '',
      company_name: cpMap[c.client_id]?.company_name || userMap[c.client_id]?.full_name || 'Client'
    },
    freelancer: {
      id: c.freelancer_id,
      full_name: userMap[c.freelancer_id]?.full_name || 'Freelancer',
      avatar_url: userMap[c.freelancer_id]?.avatar_url || '',
      headline: fpMap[c.freelancer_id]?.headline || ''
    },
    milestones: (milestones || []).filter((m) => m.contract_id === c.id),
    submissions: (submissions || []).filter((s) => s.contract_id === c.id),
    payments: (payments || []).filter((p) => p.contract_id === c.id),
    reviews: (reviews || []).filter((r) => r.contract_id === c.id)
  }));
}

async function handleGet(url) {
  const [path, queryStr] = url.split('?');
  const params = new URLSearchParams(queryStr || '');

  // Auth Me
  if (path === '/auth/me') {
    const uid = await requireAuthUserId();
    const { data: profile } = await insforge.database.from('profiles').select('*').eq('id', uid).maybeSingle();
    if (!profile) throw makeApiError('User profile not initialized yet', 404);
    let roleProfile = {};
    if (profile.role === 'freelancer') {
      const { data: fp } = await insforge.database
        .from('freelancer_profiles')
        .select('*, freelancer_skills(skills(id, name, category))')
        .eq('user_id', uid)
        .maybeSingle();
      if (fp) {
        roleProfile = { ...fp, skills: (fp.freelancer_skills || []).map((fs) => fs.skills).filter(Boolean) };
      }
    } else if (profile.role === 'client') {
      const { data: cp } = await insforge.database.from('client_profiles').select('*').eq('user_id', uid).maybeSingle();
      if (cp) roleProfile = cp;
    }
    return { data: { success: true, user: { ...profile, profile: roleProfile } } };
  }

  // Categories with live open gig counts
  if (path === '/categories') {
    let cats = [];
    let openProjects = [];
    try {
      const [{ data: catRows, error: catErr }, { data: projRows, error: projErr }] = await Promise.all([
        insforge.database.from('categories').select('*'),
        insforge.database.from('projects').select('category_id').eq('status', 'Open')
      ]);
      if (!catErr && Array.isArray(catRows) && catRows.length > 0) {
        cats = catRows;
      }
      if (!projErr && Array.isArray(projRows)) {
        openProjects = projRows;
      }
    } catch {
      // Fallback to built-in 18 student disciplines if InsForge is unreachable
    }

    const counts = {};
    openProjects.forEach((p) => {
      counts[p.category_id] = (counts[p.category_id] || 0) + 1;
    });

    const baseList = cats.length > 0 ? cats : DEFAULT_CATEGORIES;
    const enriched = sortCategories(baseList).map((c) => ({
      ...c,
      project_count: cats.length > 0
        ? (counts[c.id] || 0)
        : (openProjects.length > 0 ? (counts[c.id] || 0) : (c.project_count ?? 1))
    }));
    return { data: { success: true, categories: enriched } };
  }

  // Skills
  if (path === '/skills') {
    try {
      const { data, error } = await insforge.database.from('skills').select('*').order('name', { ascending: true });
      if (!error && Array.isArray(data) && data.length > 0) {
        return { data: { success: true, skills: data } };
      }
    } catch {
      // Fallback to seeded skills when InsForge is unreachable
    }
    return { data: { success: true, skills: [...DEFAULT_SKILLS].sort((a, b) => a.name.localeCompare(b.name)) } };
  }

  // Featured Projects
  if (path === '/projects/featured') {
    try {
      const { data, error } = await insforge.database
        .from('projects')
        .select('*')
        .eq('status', 'Open')
        .eq('featured', true)
        .order('created_at', { ascending: false })
        .limit(6);
      if (!error && Array.isArray(data) && data.length > 0) {
        const enriched = await enrichProjects(data);
        return { data: { success: true, projects: enriched } };
      }
    } catch {
      // Fallback to seeded featured projects when InsForge is unreachable
    }
    return { data: { success: true, projects: DEFAULT_PROJECTS.filter((p) => p.featured).slice(0, 6) } };
  }

  // Client My Projects
  if (path === '/projects/my-projects') {
    const uid = await requireAuthUserId();
    const { data, error } = await insforge.database
      .from('projects')
      .select('*')
      .eq('client_id', uid)
      .order('created_at', { ascending: false });
    if (error) throw makeApiError(error.message, 500);
    return { data: { success: true, projects: await enrichProjects(data || []) } };
  }

  // Projects List with Filters
  if (path === '/projects') {
    const status = params.get('status') || 'Open';
    const categoryParam = params.get('category');
    const exp = params.get('experience_level');
    const minBudget = params.get('min_budget');
    const maxBudget = params.get('max_budget');
    const sort = params.get('sort') || 'newest';
    const search = (params.get('search') || '').trim().toLowerCase();
    const skill = (params.get('skill') || '').trim().toLowerCase();
    const page = parseInt(params.get('page') || '1', 10) || 1;
    const limit = parseInt(params.get('limit') || '12', 10) || 12;

    let selectedCategory = null;
    if (categoryParam && categoryParam !== 'all') {
      selectedCategory = DEFAULT_CATEGORIES.find(
        (c) => c.slug === categoryParam || c.id === categoryParam
      ) || null;
    }

    let enriched = null;
    try {
      let query = insforge.database.from('projects').select('*');
      if (status && status !== 'all') query = query.eq('status', status);

      if (categoryParam && categoryParam !== 'all') {
        const { data: catMatch } = await insforge.database
          .from('categories')
          .select('*')
          .or(`slug.eq.${categoryParam},id.eq.${categoryParam}`)
          .maybeSingle();
        const resolvedCat = catMatch || selectedCategory;
        if (resolvedCat) {
          selectedCategory = resolvedCat;
          query = query.eq('category_id', resolvedCat.id);
        } else {
          return { data: { success: true, total: 0, page: 1, totalPages: 1, selectedCategory: null, projects: [] } };
        }
      }

      if (exp && exp !== 'all') query = query.eq('experience_level', exp);
      if (minBudget) query = query.gte('budget', Number(minBudget));
      if (maxBudget) query = query.lte('budget', Number(maxBudget));

      if (sort === 'budget-high') query = query.order('budget', { ascending: false });
      else if (sort === 'budget-low') query = query.order('budget', { ascending: true });
      else if (sort === 'popular') query = query.order('proposals_count', { ascending: false });
      else query = query.order('created_at', { ascending: false });

      const { data: rawProjects, error } = await query.limit(100);
      if (!error && Array.isArray(rawProjects)) {
        enriched = await enrichProjects(rawProjects);
      }
    } catch {
      enriched = null;
    }

    // Fallback to seeded catalog if InsForge is unreachable
    if (enriched === null) {
      if (categoryParam && categoryParam !== 'all' && !selectedCategory) {
        return { data: { success: true, total: 0, page: 1, totalPages: 1, selectedCategory: null, projects: [] } };
      }
      enriched = DEFAULT_PROJECTS.filter((p) => {
        if (status && status !== 'all' && p.status !== status) return false;
        if (selectedCategory && p.category_id !== selectedCategory.id) return false;
        if (exp && exp !== 'all' && p.experience_level !== exp) return false;
        if (minBudget && p.budget < Number(minBudget)) return false;
        if (maxBudget && p.budget > Number(maxBudget)) return false;
        return true;
      });
      if (sort === 'budget-high') enriched = [...enriched].sort((a, b) => b.budget - a.budget);
      else if (sort === 'budget-low') enriched = [...enriched].sort((a, b) => a.budget - b.budget);
      else if (sort === 'popular') enriched = [...enriched].sort((a, b) => (b.proposals_count || 0) - (a.proposals_count || 0));
      else enriched = [...enriched].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    }

    if (search) {
      enriched = enriched.filter((p) =>
        p.title.toLowerCase().includes(search) ||
        p.description.toLowerCase().includes(search) ||
        p.skills.some((s) => s.name.toLowerCase().includes(search))
      );
    }

    if (skill) {
      enriched = enriched.filter((p) =>
        p.skills.some((s) => s.name.toLowerCase() === skill || s.id.toLowerCase() === skill)
      );
    }

    const total = enriched.length;
    const paginated = enriched.slice((page - 1) * limit, page * limit);

    return {
      data: {
        success: true,
        total,
        page,
        totalPages: Math.ceil(total / limit) || 1,
        selectedCategory,
        projects: paginated
      }
    };
  }

  // Project Detail
  if (path.startsWith('/projects/')) {
    const id = path.split('/')[2];
    try {
      const { data, error } = await insforge.database.from('projects').select('*').eq('id', id).maybeSingle();
      if (!error && data) {
        const [enriched] = await enrichProjects([data]);
        return { data: { success: true, project: enriched } };
      }
    } catch {
      // Fall back to seeded project detail if InsForge is unreachable
    }
    const fallbackProj = DEFAULT_PROJECTS.find((p) => p.id === id);
    if (fallbackProj) {
      return { data: { success: true, project: fallbackProj } };
    }
    throw makeApiError('Project not found', 404);
  }

  // Freelancers List / Top Rated / Detail
  if (path === '/freelancers' || path === '/freelancers/top-rated') {
    let fps = [];
    try {
      const { data, error } = await insforge.database
        .from('freelancer_profiles')
        .select('*, freelancer_skills(skills(id, name, category))')
        .order('average_rating', { ascending: false })
        .limit(50);
      if (!error && Array.isArray(data)) {
        fps = data;
      }
    } catch {
      fps = [];
    }

    const userIds = (fps || []).map((f) => f.user_id);
    const userMap = await getProfileMap(userIds);
    let list = (fps || [])
      .map((fp) => ({
        ...fp,
        user: userMap[fp.user_id] || { id: fp.user_id, full_name: 'Student Freelancer' },
        skills: (fp.freelancer_skills || []).map((fs) => fs.skills).filter(Boolean)
      }))
      .filter((f) => f.user.status !== 'suspended');

    const search = (params.get('search') || '').trim().toLowerCase();
    if (search) {
      list = list.filter((f) =>
        (f.user.full_name || '').toLowerCase().includes(search) ||
        (f.headline || '').toLowerCase().includes(search) ||
        (f.college || '').toLowerCase().includes(search)
      );
    }

    const skill = (params.get('skill') || '').trim().toLowerCase();
    if (skill) {
      list = list.filter((f) => f.skills.some((s) => s.name.toLowerCase() === skill));
    }

    return { data: { success: true, total: list.length, freelancers: path.endsWith('top-rated') ? list.slice(0, 4) : list } };
  }

  if (path.startsWith('/freelancers/')) {
    const id = path.split('/')[2];
    const { data: fp } = await insforge.database
      .from('freelancer_profiles')
      .select('*, freelancer_skills(skills(id, name, category))')
      .or(`user_id.eq.${id},id.eq.${id}`)
      .maybeSingle();
    if (!fp) throw makeApiError('Freelancer profile not found', 404);

    const [userMap, { data: portfolio }, { data: reviews }] = await Promise.all([
      getProfileMap([fp.user_id]),
      insforge.database.from('portfolio_projects').select('*').eq('freelancer_id', fp.user_id),
      insforge.database.from('reviews').select('*').eq('reviewee_id', fp.user_id).order('created_at', { ascending: false })
    ]);

    return {
      data: {
        success: true,
        freelancer: {
          ...fp,
          user: userMap[fp.user_id] || { id: fp.user_id, full_name: 'Student Freelancer' },
          skills: (fp.freelancer_skills || []).map((fs) => fs.skills).filter(Boolean),
          portfolio: portfolio || [],
          reviews: reviews || []
        }
      }
    };
  }

  // Applications
  if (path === '/applications/my-applications') {
    const uid = await requireAuthUserId();
    const { data, error } = await insforge.database
      .from('applications')
      .select('*')
      .eq('freelancer_id', uid)
      .order('created_at', { ascending: false });
    if (error) throw makeApiError(error.message, 500);
    return { data: { success: true, applications: await enrichApplications(data || []) } };
  }

  if (path === '/applications/client-applications') {
    const uid = await requireAuthUserId();
    const { data: myProjs } = await insforge.database.from('projects').select('id').eq('client_id', uid);
    const pIds = (myProjs || []).map((p) => p.id);
    if (!pIds.length) return { data: { success: true, applications: [] } };
    const { data, error } = await insforge.database
      .from('applications')
      .select('*')
      .in('project_id', pIds)
      .order('created_at', { ascending: false });
    if (error) throw makeApiError(error.message, 500);
    return { data: { success: true, applications: await enrichApplications(data || []) } };
  }

  if (path.startsWith('/applications/project/')) {
    const projectId = path.split('/')[3];
    const { data, error } = await insforge.database
      .from('applications')
      .select('*')
      .eq('project_id', projectId)
      .order('created_at', { ascending: false });
    if (error) throw makeApiError(error.message, 500);
    return { data: { success: true, applications: await enrichApplications(data || []) } };
  }

  // Contracts
  if (path === '/contracts') {
    const uid = await requireAuthUserId();
    const { data, error } = await insforge.database
      .from('contracts')
      .select('*')
      .or(`client_id.eq.${uid},freelancer_id.eq.${uid}`)
      .order('created_at', { ascending: false });
    if (error) throw makeApiError(error.message, 500);
    return { data: { success: true, contracts: await enrichContracts(data || []) } };
  }

  if (path.startsWith('/contracts/')) {
    const id = path.split('/')[2];
    const { data, error } = await insforge.database.from('contracts').select('*').eq('id', id).maybeSingle();
    if (error || !data) throw makeApiError('Contract not found', 404);
    const [enriched] = await enrichContracts([data]);
    return { data: { success: true, contract: enriched } };
  }

  // Payments
  if (path === '/payments/stats') {
    const uid = await requireAuthUserId();
    const { data: profile } = await insforge.database.from('profiles').select('role').eq('id', uid).single();
    if (profile?.role === 'freelancer') {
      const [{ data: myPayments }, { data: activeContracts }] = await Promise.all([
        insforge.database.from('payments').select('freelancer_amount').eq('freelancer_id', uid),
        insforge.database.from('contracts').select('agreed_budget').eq('freelancer_id', uid).eq('status', 'In Progress')
      ]);
      const totalEarned = (myPayments || []).reduce((s, p) => s + Number(p.freelancer_amount || 0), 0);
      const inEscrow = (activeContracts || []).reduce((s, c) => s + Number(c.agreed_budget || 0) * 0.95, 0);
      return {
        data: {
          success: true,
          stats: {
            totalEarned: Number(totalEarned.toFixed(2)),
            inEscrow: Number(inEscrow.toFixed(2)),
            completedPaymentsCount: (myPayments || []).length,
            availableForPayout: Number(totalEarned.toFixed(2))
          }
        }
      };
    } else {
      const [{ data: myPayments }, { data: activeContracts }] = await Promise.all([
        insforge.database.from('payments').select('amount').eq('client_id', uid),
        insforge.database.from('contracts').select('agreed_budget').eq('client_id', uid).eq('status', 'In Progress')
      ]);
      const totalSpent = (myPayments || []).reduce((s, p) => s + Number(p.amount || 0), 0);
      const activeInEscrow = (activeContracts || []).reduce((s, c) => s + Number(c.agreed_budget || 0), 0);
      return {
        data: {
          success: true,
          stats: {
            totalSpent: Number(totalSpent.toFixed(2)),
            activeInEscrow: Number(activeInEscrow.toFixed(2)),
            invoicesCount: (myPayments || []).length
          }
        }
      };
    }
  }

  if (path === '/payments/history') {
    const uid = await requireAuthUserId();
    const { data: payments } = await insforge.database
      .from('payments')
      .select('*')
      .or(`client_id.eq.${uid},freelancer_id.eq.${uid}`)
      .order('created_at', { ascending: false });

    const userIds = (payments || []).flatMap((p) => [p.client_id, p.freelancer_id]);
    const cIds = [...new Set((payments || []).map((p) => p.contract_id).filter(Boolean))];
    const [userMap, { data: contracts }] = await Promise.all([
      getProfileMap(userIds),
      cIds.length ? insforge.database.from('contracts').select('id, title').in('id', cIds) : Promise.resolve({ data: [] })
    ]);
    const cMap = {};
    (contracts || []).forEach((c) => { cMap[c.id] = c; });

    return {
      data: {
        success: true,
        payments: (payments || []).map((p) => ({
          ...p,
          razorpay_order_id: p.razorpay_order_id || p.reference_id || '',
          project_title: cMap[p.contract_id]?.title || 'Freelance Contract',
          client_name: userMap[p.client_id]?.full_name || 'Client',
          freelancer_name: userMap[p.freelancer_id]?.full_name || 'Freelancer'
        }))
      }
    };
  }

  // Reviews
  if (path === '/reviews/my-reviews' || path.startsWith('/reviews/user/')) {
    const uid = path === '/reviews/my-reviews' ? await requireAuthUserId() : path.split('/')[3];
    const { data: reviews } = await insforge.database
      .from('reviews')
      .select('*')
      .eq('reviewee_id', uid)
      .order('created_at', { ascending: false });

    const reviewerMap = await getProfileMap((reviews || []).map((r) => r.reviewer_id));
    const avg = reviews?.length ? Number((reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(2)) : 5.0;

    return {
      data: {
        success: true,
        total: (reviews || []).length,
        averageRating: avg,
        reviews: (reviews || []).map((r) => ({
          ...r,
          reviewer_name: reviewerMap[r.reviewer_id]?.full_name || 'Verified User',
          reviewer_avatar: reviewerMap[r.reviewer_id]?.avatar_url || ''
        }))
      }
    };
  }

  // Conversations & Messages
  if (path === '/conversations') {
    const uid = await requireAuthUserId();
    const { data: myMembers } = await insforge.database.from('conversation_members').select('conversation_id, unread_count').eq('user_id', uid);
    const convIds = (myMembers || []).map((m) => m.conversation_id);
    if (!convIds.length) return { data: { success: true, conversations: [] } };

    const [{ data: convs }, { data: allMembers }] = await Promise.all([
      insforge.database.from('conversations').select('*').in('id', convIds).order('last_message_at', { ascending: false }),
      insforge.database.from('conversation_members').select('*').in('conversation_id', convIds)
    ]);

    const otherIds = (allMembers || []).map((m) => m.user_id).filter((id) => id !== uid);
    const userMap = await getProfileMap(otherIds);

    const enriched = (convs || []).map((c) => {
      const other = (allMembers || []).find((m) => m.conversation_id === c.id && m.user_id !== uid);
      const mine = (myMembers || []).find((m) => m.conversation_id === c.id);
      const recipient = other ? userMap[other.user_id] : null;
      return {
        ...c,
        recipient: recipient || { id: other?.user_id, full_name: 'Project Contact', role: 'user' },
        unread_count: mine?.unread_count || 0
      };
    });
    return { data: { success: true, conversations: enriched } };
  }

  if (path.startsWith('/conversations/') && path.endsWith('/messages')) {
    const convId = path.split('/')[2];
    const uid = await requireAuthUserId();
    const { data: msgs, error } = await insforge.database
      .from('messages')
      .select('*')
      .eq('conversation_id', convId)
      .order('created_at', { ascending: true });
    if (error) throw makeApiError(error.message, 403);

    await insforge.database
      .from('conversation_members')
      .update({ unread_count: 0 })
      .eq('conversation_id', convId)
      .eq('user_id', uid);

    return { data: { success: true, messages: msgs || [] } };
  }

  // Notifications
  if (path === '/notifications') {
    const uid = await requireAuthUserId();
    const { data: notifs } = await insforge.database
      .from('notifications')
      .select('*')
      .eq('user_id', uid)
      .order('created_at', { ascending: false })
      .limit(50);
    return {
      data: {
        success: true,
        unreadCount: (notifs || []).filter((n) => !n.is_read).length,
        notifications: notifs || []
      }
    };
  }

  // Portfolio
  if (path === '/portfolio/my') {
    const uid = await requireAuthUserId();
    const { data } = await insforge.database.from('portfolio_projects').select('*').eq('freelancer_id', uid).order('created_at', { ascending: false });
    return { data: { success: true, portfolio: data || [] } };
  }

  // AI Recommendations & Resume/Profile Insights (backed by live InsForge Postgres data)
  if (path === '/ai/recommend-gigs') {
    const uid = await requireAuthUserId();
    const [{ data: fp }, { data: openProjs }] = await Promise.all([
      insforge.database.from('freelancer_profiles').select('*, freelancer_skills(skill_id)').eq('user_id', uid).maybeSingle(),
      insforge.database.from('projects').select('*').eq('status', 'Open').order('created_at', { ascending: false }).limit(20)
    ]);
    const mySkillIds = new Set((fp?.freelancer_skills || []).map((fs) => fs.skill_id));
    const enriched = await enrichProjects(openProjs || []);
    const scored = enriched.map((p) => {
      const matchedSkills = p.skills.filter((s) => mySkillIds.has(s.id));
      const score = Math.min(98, 65 + matchedSkills.length * 12);
      const matchReasons = matchedSkills.length
        ? [`Matches ${matchedSkills.length} of your listed skill(s): ${matchedSkills.map((s) => s.name).slice(0, 3).join(', ')}`]
        : ['Fits emerging student talent & entry deliverables'];
      return { ...p, matchScore: score, matchPercentage: score, matchReasons };
    }).sort((a, b) => b.matchScore - a.matchScore);
    return { data: { success: true, recommendations: scored.slice(0, 6) } };
  }

  if (path === '/ai/profile-improvements' || path === '/ai/improve-resume') {
    const uid = await requireAuthUserId();
    const [{ data: userProf }, { data: fp }] = await Promise.all([
      insforge.database.from('profiles').select('full_name').eq('id', uid).maybeSingle(),
      insforge.database.from('freelancer_profiles').select('*, freelancer_skills(skill_id, skills(name))').eq('user_id', uid).maybeSingle()
    ]);

    const skillNames = (fp?.freelancer_skills || []).map((fs) => fs.skills?.name).filter(Boolean);
    const suggestions = [];
    if (!fp?.headline) suggestions.push('Add a clear specialization headline highlighting your primary stack.');
    if (!fp?.about_me || fp.about_me.length < 60) suggestions.push('Expand your bio with measurable coursework or project outcomes.');
    if (!fp?.resume_url) suggestions.push('Upload your latest PDF resume to boost client trust.');
    if (!fp?.github_url && !fp?.website_url) suggestions.push('Link your GitHub, Behance, or portfolio website.');
    if (!skillNames.length) suggestions.push('Select at least 3 verified skills to improve gig matching.');

    const completionPercentage = fp?.profile_completion_percentage ?? 50;
    const topSkills = skillNames.length ? skillNames.slice(0, 3).join(', ') : 'Full-Stack Web & UI Engineering';
    const degreeLabel = fp?.degree || 'University Student';
    const collegeLabel = fp?.college || 'Campus Innovator';

    return {
      data: {
        success: true,
        evaluation: {
          completionPercentage,
          score: completionPercentage,
          recommendations: suggestions,
          suggestions
        },
        improvements: {
          suggestedHeadline: `${topSkills} Specialist | ${degreeLabel} @ ${collegeLabel}`,
          optimizedAboutMe: `Motivated ${degreeLabel} at ${collegeLabel} focused on ${topSkills}. ${userProf?.full_name || 'I'} deliver clean, milestone-driven work with clear communication, tested deliverables, and fast iteration cycles.`,
          tips: suggestions
        },
        tips: suggestions
      }
    };
  }

  // Admin Endpoints
  if (path === '/admin/stats') {
    const [{ data: profiles }, { data: projs }, { data: payments }, { data: disputes }, { data: contracts }, { data: applications }] = await Promise.all([
      insforge.database.from('profiles').select('id, role, is_verified, status, created_at'),
      insforge.database.from('projects').select('id, status, budget'),
      insforge.database.from('payments').select('amount, platform_fee, created_at'),
      insforge.database.from('disputes').select('id, status'),
      insforge.database.from('contracts').select('id, status'),
      insforge.database.from('applications').select('id')
    ]);
    const totalGrossRevenue = (payments || []).reduce((s, p) => s + Number(p.amount || 0), 0);
    const totalFees = (payments || []).reduce((s, p) => s + Number(p.platform_fee || 0), 0);
    const activeProjects = (projs || []).filter((p) => p.status === 'Open' || p.status === 'In Progress').length;
    const completedProjects = (projs || []).filter((p) => p.status === 'Completed').length;

    const monthBucket = new Map();
    const fmtMonth = (d) => new Date(d).toLocaleString('en-US', { month: 'short' });
    (profiles || []).forEach((u) => {
      const m = fmtMonth(u.created_at || Date.now());
      const entry = monthBucket.get(m) || { month: m, users: 0, revenue: 0 };
      entry.users += 1;
      monthBucket.set(m, entry);
    });
    (payments || []).forEach((p) => {
      const m = fmtMonth(p.created_at || Date.now());
      const entry = monthBucket.get(m) || { month: m, users: 0, revenue: 0 };
      entry.revenue += Number(p.amount || 0);
      monthBucket.set(m, entry);
    });

    return {
      data: {
        success: true,
        stats: {
          totalUsers: (profiles || []).length,
          freelancersCount: (profiles || []).filter((u) => u.role === 'freelancer').length,
          clientsCount: (profiles || []).filter((u) => u.role === 'client').length,
          totalProjects: (projs || []).length,
          openProjects: (projs || []).filter((p) => p.status === 'Open').length,
          activeProjects,
          completedProjects,
          activeContracts: (contracts || []).filter((c) => c.status === 'In Progress' || c.status === 'Submitted').length,
          totalApplications: (applications || []).length,
          openDisputes: (disputes || []).filter((d) => d.status === 'Open').length,
          totalGrossRevenue: Number(totalGrossRevenue.toFixed(2)),
          platformRevenue: Number(totalFees.toFixed(2)),
          platformCommissionEarned: Number(totalFees.toFixed(2)),
          monthlyStats: Array.from(monthBucket.values())
        }
      }
    };
  }

  if (path === '/admin/users') {
    let query = insforge.database.from('profiles').select('*').order('created_at', { ascending: false });
    const role = params.get('role');
    if (role && role !== 'all') query = query.eq('role', role);
    const status = params.get('status');
    if (status && status !== 'all') query = query.eq('status', status);
    const { data, error } = await query;
    if (error) throw makeApiError(error.message, 403);
    const search = (params.get('search') || '').trim().toLowerCase();
    const filtered = search
      ? (data || []).filter((u) => (u.full_name || '').toLowerCase().includes(search) || (u.email || '').toLowerCase().includes(search))
      : (data || []);

    const userIds = filtered.map((u) => u.id);
    const [{ data: fpRows }, { data: cpRows }] = userIds.length
      ? await Promise.all([
          insforge.database.from('freelancer_profiles').select('user_id, college').in('user_id', userIds),
          insforge.database.from('client_profiles').select('user_id, company_name').in('user_id', userIds)
        ])
      : [{ data: [] }, { data: [] }];
    const fpMap = Object.fromEntries((fpRows || []).map((f) => [f.user_id, f]));
    const cpMap = Object.fromEntries((cpRows || []).map((c) => [c.user_id, c]));

    const enrichedUsers = filtered.map((u) => ({
      ...u,
      profile: u.role === 'freelancer' ? (fpMap[u.id] || {}) : (cpMap[u.id] || {})
    }));
    return { data: { success: true, users: enrichedUsers } };
  }

  if (path === '/admin/projects') {
    const { data, error } = await insforge.database.from('projects').select('*').order('created_at', { ascending: false });
    if (error) throw makeApiError(error.message, 403);
    const enriched = await enrichProjects(data || []);
    const clientIds = [...new Set(enriched.map((p) => p.client_id).filter(Boolean))];
    const { data: profs } = clientIds.length
      ? await insforge.database.from('profiles').select('id, email').in('id', clientIds)
      : { data: [] };
    const emailMap = Object.fromEntries((profs || []).map((p) => [p.id, p.email]));
    return {
      data: {
        success: true,
        projects: enriched.map((p) => ({
          ...p,
          client_email: emailMap[p.client_id] || p.client_display_name || 'UniGigs Partner'
        }))
      }
    };
  }

  if (path === '/admin/disputes') {
    const { data } = await insforge.database.from('disputes').select('*').order('created_at', { ascending: false });
    return { data: { success: true, disputes: data || [] } };
  }

  if (path === '/admin/transactions') {
    const { data: payments } = await insforge.database.from('payments').select('*').order('created_at', { ascending: false });
    const rows = payments || [];
    const userIds = rows.flatMap((p) => [p.client_id, p.freelancer_id]);
    const cIds = [...new Set(rows.map((p) => p.contract_id).filter(Boolean))];
    const [userMap, { data: contracts }] = await Promise.all([
      getProfileMap(userIds),
      cIds.length ? insforge.database.from('contracts').select('id, title').in('id', cIds) : Promise.resolve({ data: [] })
    ]);
    const cMap = {};
    (contracts || []).forEach((c) => { cMap[c.id] = c; });

    return {
      data: {
        success: true,
        transactions: rows.map((p) => ({
          ...p,
          razorpay_order_id: p.razorpay_order_id || p.reference_id || '',
          contract_title: cMap[p.contract_id]?.title || 'Contract',
          client_name: userMap[p.client_id]?.full_name || 'Client',
          freelancer_name: userMap[p.freelancer_id]?.full_name || 'Freelancer'
        }))
      }
    };
  }

  if (path === '/admin/settings') {
    const { data } = await insforge.database.from('platform_settings').select('*');
    const settingsObj = {};
    (data || []).forEach((s) => { settingsObj[s.key] = s.value; });
    return { data: { success: true, settings: data || [], settingsMap: settingsObj } };
  }

  throw makeApiError(`Unsupported GET endpoint: ${path}`, 404);
}

async function handlePost(url, body = {}) {
  const uid = await requireAuthUserId();

  // Create Project
  if (url === '/projects') {
    const { title, description, budget, payment_type, project_duration, experience_level, category_id, skills = [] } = body;
    const { data: prof } = await insforge.database.from('profiles').select('full_name').eq('id', uid).single();
    const { data: cp } = await insforge.database.from('client_profiles').select('company_name').eq('user_id', uid).maybeSingle();

    const normalizedExp = ['beginner', 'intermediate', 'expert'].includes(experience_level)
      ? experience_level
      : 'beginner';

    const { data: created, error } = await insforge.database
      .from('projects')
      .insert([{
        client_id: uid,
        client_display_name: cp?.company_name || prof?.full_name || 'Client',
        category_id: category_id || 'cat-1',
        title,
        description,
        budget: Number(budget),
        payment_type: payment_type || 'fixed',
        project_duration: project_duration || '2 weeks',
        deadline: new Date(Date.now() + 21 * 86400000).toISOString(),
        experience_level: normalizedExp,
        status: 'Open'
      }])
      .select()
      .single();
    if (error) throw makeApiError(error.message, 400);

    if (Array.isArray(skills) && skills.length) {
      const { data: allSkills } = await insforge.database.from('skills').select('id, name');
      const psRows = [];
      skills.forEach((sk) => {
        const t = String(sk).trim().toLowerCase();
        const found = (allSkills || []).find((s) => s.id.toLowerCase() === t || s.name.toLowerCase() === t);
        if (found) psRows.push({ project_id: created.id, skill_id: found.id });
      });
      if (psRows.length) await insforge.database.from('project_skills').insert(psRows);
    }

    const [enriched] = await enrichProjects([created]);
    return { data: { success: true, project: enriched } };
  }

  // Apply for Project
  if (url === '/applications') {
    const { project_id, cover_letter, bid_amount, estimated_duration } = body;
    const { data: app, error } = await insforge.database
      .from('applications')
      .insert([{
        project_id,
        freelancer_id: uid,
        cover_letter,
        bid_amount: Number(bid_amount),
        estimated_duration
      }])
      .select()
      .single();
    if (error) {
      if ((error.message || '').includes('duplicate') || error.code === '23505') {
        throw makeApiError('You have already submitted a proposal for this project.', 409);
      }
      throw makeApiError(error.message, 400);
    }

    const { data: proj } = await insforge.database.from('projects').select('client_id, title').eq('id', project_id).maybeSingle();
    if (proj?.client_id) {
      await insforge.database.from('notifications').insert([{
        user_id: proj.client_id,
        title: 'New Proposal Received',
        message: `A freelancer submitted a proposal for "${proj.title}".`,
        type: 'application',
        link: '/client/applications'
      }]);
    }
    return { data: { success: true, application: app } };
  }

  // Submit Deliverable (supports FormData file upload to InsForge Storage 'deliverables')
  if (url === '/submissions') {
    const isForm = typeof FormData !== 'undefined' && body instanceof FormData;
    const contract_id = isForm ? body.get('contract_id') : body.contract_id;
    const notes = isForm ? body.get('notes') : body.notes;
    const external_link = isForm ? body.get('external_link') : body.external_link;
    const fileObj = isForm ? body.get('deliverable_file') : null;

    let attachment_url = '';
    let attachment_key = '';
    if (fileObj && fileObj instanceof File) {
      const safeName = `${uid}/${Date.now()}-${fileObj.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
      const { data: uploadData, error: upErr } = await insforge.storage.from('deliverables').upload(safeName, fileObj);
      if (upErr) throw makeApiError(upErr.message, 400);
      attachment_url = uploadData.url;
      attachment_key = uploadData.key;
    }

    const { data: sub, error } = await insforge.database
      .from('submissions')
      .insert([{
        contract_id,
        freelancer_id: uid,
        notes,
        attachment_url,
        attachment_key,
        external_link: external_link || ''
      }])
      .select()
      .single();
    if (error) throw makeApiError(error.message, 400);

    await insforge.database.from('contracts').update({ status: 'Submitted' }).eq('id', contract_id);
    return { data: { success: true, submission: sub } };
  }

  // Upload Avatar to InsForge Storage 'avatars'
  if (url === '/freelancers/avatar') {
    const fileObj = body instanceof FormData ? body.get('avatar') : null;
    if (!fileObj) throw makeApiError('Please select an image file.', 400);
    const { data: upData, error: upErr } = await insforge.storage
      .from('avatars')
      .upload(`${uid}/avatar-${Date.now()}-${fileObj.name}`, fileObj);
    if (upErr) throw makeApiError(upErr.message, 400);

    const { error: profErr } = await insforge.database.from('profiles').update({ avatar_url: upData.url, avatar_key: upData.key }).eq('id', uid);
    if (profErr) throw makeApiError(profErr.message, 400);
    return { data: { success: true, avatar_url: upData.url, avatar_key: upData.key } };
  }

  // Upload Resume to InsForge Storage 'resumes'
  if (url === '/freelancers/resume') {
    const fileObj = body instanceof FormData ? body.get('resume') : null;
    if (!fileObj) throw makeApiError('Please select a resume file.', 400);
    const { data: upData, error: upErr } = await insforge.storage
      .from('resumes')
      .upload(`${uid}/resume-${Date.now()}-${fileObj.name}`, fileObj);
    if (upErr) throw makeApiError(upErr.message, 400);

    const { error: fpErr } = await insforge.database.from('freelancer_profiles').update({ resume_url: upData.url, resume_key: upData.key }).eq('user_id', uid);
    if (fpErr) throw makeApiError(fpErr.message, 400);
    return { data: { success: true, resume_url: upData.url, resume_key: upData.key } };
  }

  // Portfolio Create
  if (url === '/portfolio') {
    const isForm = typeof FormData !== 'undefined' && body instanceof FormData;
    const title = isForm ? body.get('title') : body.title;
    const description = isForm ? body.get('description') : body.description;
    const technologies = isForm ? body.get('technologies') : body.technologies;
    const project_url = isForm ? body.get('project_url') : body.project_url;
    let image_url = isForm ? body.get('image_url') : body.image_url;
    let image_key = '';

    const fileObj = isForm ? body.get('portfolio_image') : null;
    if (fileObj && fileObj instanceof File) {
      const { data: upData, error: upErr } = await insforge.storage.from('portfolios').upload(`${uid}/${Date.now()}-${fileObj.name}`, fileObj);
      if (upErr) throw makeApiError(upErr.message, 400);
      image_url = upData.url;
      image_key = upData.key;
    }

    const { data, error } = await insforge.database
      .from('portfolio_projects')
      .insert([{
        freelancer_id: uid,
        title,
        description,
        technologies: technologies || '',
        project_url: project_url || '',
        image_url: image_url || '',
        image_key
      }])
      .select()
      .single();
    if (error) throw makeApiError(error.message, 400);
    return { data: { success: true, portfolio: data } };
  }

  // Start or Get Conversation
  if (url === '/conversations') {
    const { recipient_id, project_id } = body;
    const { data: myConvs } = await insforge.database.from('conversation_members').select('conversation_id').eq('user_id', uid);
    const myIds = (myConvs || []).map((m) => m.conversation_id);
    if (myIds.length) {
      const { data: match } = await insforge.database
        .from('conversation_members')
        .select('conversation_id')
        .eq('user_id', recipient_id)
        .in('conversation_id', myIds)
        .maybeSingle();
      if (match) {
        const { data: conv } = await insforge.database.from('conversations').select('*').eq('id', match.conversation_id).single();
        return { data: { success: true, conversation: conv } };
      }
    }

    const { data: newConv, error } = await insforge.database
      .from('conversations')
      .insert([{ project_id: project_id || null, last_message: 'Conversation started' }])
      .select()
      .single();
    if (error) throw makeApiError(error.message, 400);

    await insforge.database.from('conversation_members').insert([
      { conversation_id: newConv.id, user_id: uid },
      { conversation_id: newConv.id, user_id: recipient_id }
    ]);
    return { data: { success: true, conversation: newConv } };
  }

  if (url.startsWith('/conversations/') && url.endsWith('/messages')) {
    const convId = url.split('/')[2];
    const { data, error } = await insforge.database
      .from('messages')
      .insert([{ conversation_id: convId, sender_id: uid, message: body.message }])
      .select()
      .single();
    if (error) throw makeApiError(error.message, 400);
    return { data: { success: true, message: data } };
  }

  // Reviews
  if (url === '/reviews') {
    const { contract_id, reviewee_id, rating, comment } = body;
    const { data: profile } = await insforge.database.from('profiles').select('role').eq('id', uid).single();
    const role_type = profile?.role === 'client' ? 'freelancer' : 'client';
    const { data, error } = await insforge.database
      .from('reviews')
      .insert([{ contract_id, reviewer_id: uid, reviewee_id, rating: Number(rating), comment, role_type }])
      .select()
      .single();
    if (error) throw makeApiError(error.message, 400);
    return { data: { success: true, review: data } };
  }

  // Razorpay Test Mode Checkout Order & Verification
  if (url === '/payments/razorpay/create-order') {
    const uid = await requireAuthUserId();
    const { contract_id } = body;
    const { data: contract } = await insforge.database.from('contracts').select('*').eq('id', contract_id).single();
    if (!contract) throw makeApiError('Contract not found', 404);
    if (contract.client_id !== uid) throw makeApiError('Only the contract client can fund escrow', 403);
    if (contract.payment_status !== 'Unfunded') {
      throw makeApiError(`Contract escrow is already ${contract.payment_status}.`, 400);
    }

    const [{ data: authRes }, { data: profile }] = await Promise.all([
      insforge.auth.getCurrentUser(),
      insforge.database.from('profiles').select('full_name, phone').eq('id', uid).maybeSingle()
    ]);

    const amountPaise = Math.max(100, Math.round(Number(contract.agreed_budget) * 100));
    const { data, error } = await insforge.payments.razorpay.createOrder('test', {
      amount: amountPaise,
      currency: 'INR',
      subject: { type: 'user', id: uid },
      customerName: profile?.full_name || authRes?.user?.profile?.name || null,
      customerEmail: authRes?.user?.email || null,
      customerContact: profile?.phone || null,
      description: `UniGigs Escrow: ${contract.title}`.slice(0, 250),
      notes: {
        contract_id: String(contract.id),
        project_id: String(contract.project_id)
      }
    });

    if (error) {
      const rawMsg = error.message || 'Failed to create Razorpay order';
      const needsKeys = /unconfigured|not configured|unavailable/i.test(rawMsg);
      throw makeApiError(
        needsKeys
          ? 'Razorpay Test Mode keys are not configured on InsForge yet. Add your Test Key ID & Secret in InsForge Dashboard or via CLI (`payments razorpay config set --environment test`).'
          : rawMsg,
        400
      );
    }

    return {
      data: {
        success: true,
        order: data,
        checkoutOptions: data.checkoutOptions
      }
    };
  }

  if (url === '/payments/razorpay/verify') {
    const { contract_id, orderId, paymentId, signature } = body;
    const { error: verifyErr } = await insforge.payments.razorpay.verifyOrder('test', {
      orderId,
      paymentId,
      signature
    });

    if (verifyErr) {
      throw makeApiError(verifyErr.message || 'Razorpay payment verification failed', 400);
    }

    const { data: pay, error: rpcErr } = await insforge.database.rpc('record_verified_razorpay_payment', {
      p_contract_id: contract_id,
      p_order_id: orderId,
      p_payment_id: paymentId,
      p_environment: 'test'
    });

    if (rpcErr) {
      throw makeApiError(rpcErr.message || 'Could not record verified Razorpay payment', 400);
    }

    return {
      data: {
        success: true,
        message: 'Razorpay payment verified and escrow funded!',
        payment: pay
      }
    };
  }

  // Payments Demo / Escrow Simulation (legacy fallback)
  if (url === '/payments/simulate-demo-pay') {
    const { contract_id } = body;
    const { data: contract } = await insforge.database.from('contracts').select('*').eq('id', contract_id).single();
    if (!contract) throw makeApiError('Contract not found', 404);
    const amount = Number(contract.agreed_budget);
    const platform_fee = Number((amount * 0.05).toFixed(2));
    const freelancer_amount = Number((amount - platform_fee).toFixed(2));

    const { data: pay, error } = await insforge.database
      .from('payments')
      .insert([{
        contract_id,
        client_id: contract.client_id,
        freelancer_id: contract.freelancer_id,
        amount,
        platform_fee,
        freelancer_amount,
        payment_method: 'escrow_funded',
        status: 'Paid',
        reference_id: 'insforge_pay_' + Date.now()
      }])
      .select()
      .single();
    if (error) throw makeApiError(error.message, 400);

    await insforge.database.from('contracts').update({ payment_status: 'Funded' }).eq('id', contract_id);
    return { data: { success: true, message: 'Escrow funded successfully.', payment: pay } };
  }

  // AI Draft Generators
  if (url === '/ai/generate-proposal') {
    const { data: proj } = await insforge.database.from('projects').select('title, description, budget').eq('id', body.project_id).maybeSingle();
    const draft = `Hello!\n\nI read your project "${proj?.title || 'listing'}" carefully and would love to help deliver a clean, production-ready solution within your $${proj?.budget || ''} budget.\n\nMy approach:\n1. Clarify exact deliverables and milestones upfront.\n2. Share clean progress checkpoints for early feedback.\n3. Deliver tested, documented work on schedule.\n\nHappy to discuss details whenever you are ready!`;
    return { data: { success: true, draft } };
  }

  if (url === '/ai/generate-project-desc') {
    const { title = 'Digital Project', category = 'Development' } = body;
    const draft = `Project Overview:\nWe are seeking a motivated university freelancer for "${title}" (${category}).\n\nKey Deliverables:\n- Well-structured, responsive implementation aligned with modern best practices\n- Clean source code / assets with brief documentation\n- Regular milestone updates\n\nIdeal Candidate:\nStrong fundamentals, proactive communication, and attention to detail.`;
    return { data: { success: true, draft, description: draft } };
  }

  throw makeApiError(`Unsupported POST endpoint: ${url}`, 404);
}

async function handlePutOrPatch(method, url, body = {}) {
  const uid = await requireAuthUserId();

  // Freelancer Profile Update
  if (url === '/freelancers/profile') {
    const { skills, ...fields } = body;
    const allowed = {};
    ['headline', 'about_me', 'college', 'degree', 'graduation_year', 'hourly_rate', 'experience_level', 'github_url', 'linkedin_url', 'website_url', 'languages'].forEach((k) => {
      if (fields[k] !== undefined) allowed[k] = fields[k];
    });
    let completion = 30;
    if (allowed.headline) completion += 15;
    if (allowed.about_me) completion += 20;
    if (allowed.college) completion += 15;
    if (allowed.github_url || allowed.linkedin_url) completion += 10;
    allowed.profile_completion_percentage = Math.min(100, completion);

    const { data: fp, error } = await insforge.database
      .from('freelancer_profiles')
      .update(allowed)
      .eq('user_id', uid)
      .select()
      .single();
    if (error) throw makeApiError(error.message, 400);

    if (Array.isArray(skills) && fp) {
      await insforge.database.from('freelancer_skills').delete().eq('freelancer_id', fp.id);
      const rows = skills.map((s) => ({
        freelancer_id: fp.id,
        skill_id: typeof s === 'object' ? s.id : s
      })).filter((r) => r.skill_id);
      if (rows.length) await insforge.database.from('freelancer_skills').insert(rows);
    }
    return { data: { success: true, message: 'Profile updated successfully!', freelancer: fp } };
  }

  // Client Profile Update
  if (url === '/clients/profile') {
    const allowed = {};
    ['company_name', 'company_website', 'industry', 'company_size', 'about_company'].forEach((k) => {
      if (body[k] !== undefined) allowed[k] = body[k];
    });
    const { data, error } = await insforge.database.from('client_profiles').update(allowed).eq('user_id', uid).select().single();
    if (error) throw makeApiError(error.message, 400);
    return { data: { success: true, message: 'Business profile updated!', profile: data } };
  }

  // Application Status Update
  if (url.startsWith('/applications/') && url.endsWith('/status')) {
    const appId = url.split('/')[2];
    if (body.status === 'Accepted') {
      const { data: contract, error } = await insforge.database.rpc('accept_application', { p_application_id: appId });
      if (error) throw makeApiError(error.message, 400);
      return { data: { success: true, message: 'Proposal accepted!', contract } };
    }
    const { data, error } = await insforge.database
      .from('applications')
      .update({ status: body.status })
      .eq('id', appId)
      .select()
      .single();
    if (error) throw makeApiError(error.message, 403);
    return { data: { success: true, application: data } };
  }

  // Submissions Approve / Revision
  if (url.startsWith('/submissions/') && (url.endsWith('/approve') || url.endsWith('/revision'))) {
    const subId = url.split('/')[2];
    const nextStatus = url.endsWith('/approve') ? 'Approved' : 'Revision Requested';
    const { data, error } = await insforge.database
      .from('submissions')
      .update({ status: nextStatus, feedback: body.feedback || '' })
      .eq('id', subId)
      .select()
      .single();
    if (error) throw makeApiError(error.message, 403);
    return { data: { success: true, submission: data } };
  }

  // Complete Contract
  if (url.startsWith('/contracts/') && url.endsWith('/complete')) {
    const contractId = url.split('/')[2];
    const { data: contract, error } = await insforge.database.rpc('complete_contract', { p_contract_id: contractId });
    if (error) throw makeApiError(error.message, 403);
    return { data: { success: true, contract } };
  }

  // Notifications Read
  if (url === '/notifications/read-all') {
    await insforge.database.from('notifications').update({ is_read: true }).eq('user_id', uid).eq('is_read', false);
    return { data: { success: true } };
  }
  if (url.startsWith('/notifications/') && url.endsWith('/read')) {
    const notifId = url.split('/')[2];
    await insforge.database.from('notifications').update({ is_read: true }).eq('id', notifId).eq('user_id', uid);
    return { data: { success: true } };
  }

  // Portfolio Update
  if (url.startsWith('/portfolio/')) {
    const portId = url.split('/')[2];
    const isForm = typeof FormData !== 'undefined' && body instanceof FormData;
    const updates = {
      title: isForm ? body.get('title') : body.title,
      description: isForm ? body.get('description') : body.description,
      technologies: isForm ? body.get('technologies') : body.technologies,
      project_url: isForm ? body.get('project_url') : body.project_url
    };
    const fileObj = isForm ? body.get('portfolio_image') : null;
    if (fileObj && fileObj instanceof File) {
      const { data: upData } = await insforge.storage.from('portfolios').upload(`${uid}/${Date.now()}-${fileObj.name}`, fileObj);
      if (upData) {
        updates.image_url = upData.url;
        updates.image_key = upData.key;
      }
    }
    const { data, error } = await insforge.database.from('portfolio_projects').update(updates).eq('id', portId).select().single();
    if (error) throw makeApiError(error.message, 400);
    return { data: { success: true, portfolio: data } };
  }

  // Admin Actions
  if (url.startsWith('/admin/users/') && url.endsWith('/verify')) {
    const targetId = url.split('/')[3];
    const { data, error } = await insforge.database.rpc('admin_toggle_user_verify', { p_user_id: targetId });
    if (error) throw makeApiError(error.message, 403);
    return { data: { success: true, is_verified: data } };
  }

  if (url.startsWith('/admin/users/') && url.endsWith('/status')) {
    const targetId = url.split('/')[3];
    const { error } = await insforge.database.rpc('admin_update_user_status', { p_user_id: targetId, p_status: body.status });
    if (error) throw makeApiError(error.message, 403);
    return { data: { success: true } };
  }

  if (url.startsWith('/admin/disputes/') && url.endsWith('/resolve')) {
    const disputeId = url.split('/')[3];
    const { error } = await insforge.database
      .from('disputes')
      .update({ status: body.status || 'Resolved', resolution: body.resolution || body.resolution_notes || '' })
      .eq('id', disputeId);
    if (error) throw makeApiError(error.message, 403);
    return { data: { success: true } };
  }

  if (url === '/admin/settings') {
    const { error } = await insforge.database
      .from('platform_settings')
      .update({ value: String(body.value) })
      .eq('key', body.key);
    if (error) throw makeApiError(error.message, 403);
    return { data: { success: true } };
  }

  throw makeApiError(`Unsupported ${method} endpoint: ${url}`, 404);
}

async function handleDelete(url) {
  await requireAuthUserId();

  if (url.startsWith('/projects/') || url.startsWith('/admin/projects/')) {
    const id = url.split('/').pop();
    const { error } = await insforge.database.from('projects').delete().eq('id', id);
    if (error) throw makeApiError(error.message, 403);
    return { data: { success: true } };
  }

  if (url.startsWith('/portfolio/')) {
    const id = url.split('/')[2];
    const { error } = await insforge.database.from('portfolio_projects').delete().eq('id', id);
    if (error) throw makeApiError(error.message, 403);
    return { data: { success: true } };
  }

  throw makeApiError(`Unsupported DELETE endpoint: ${url}`, 404);
}

const api = {
  get: (url) => handleGet(url),
  post: (url, body) => handlePost(url, body),
  put: (url, body) => handlePutOrPatch('PUT', url, body),
  patch: (url, body) => handlePutOrPatch('PATCH', url, body),
  delete: (url) => handleDelete(url)
};

export default api;
