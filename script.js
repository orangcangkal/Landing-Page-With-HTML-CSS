const SUPABASE_URL = 'https://dhegtninxbclrvnlfcvh.supabase.co';
const SUPABASE_KEY = 'sb_publishable_25QNydTKo_vvNc7NU9b9OA_w_p5dOmD';
//const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRoZWd0bmlueGJjbHJ2bmxmY3ZoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY4ODM0NTMsImV4cCI6MjExMjQ1OTQ1M30.UcmWHjytZ00A8N96jj3AeAGM8zsNQniTMjEB0F_G7LA';


// Library CDN menyediakan objek global "supabase". Jangan pakai nama itu untuk variabel lain.
const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

const exploreBtn = document.getElementById('explore-btn');
const locationSelect = document.getElementById('location');
const resultsBox = document.getElementById('city-results');

function showMessage(text) {
  resultsBox.textContent = '';
  const p = document.createElement('p');
  p.className = 'city-message';
  p.textContent = text;
  resultsBox.appendChild(p);
}

function showCities(cities) {
  resultsBox.textContent = '';
  cities.forEach((city) => {
    const card = document.createElement('div');
    card.className = 'city-card';
    card.textContent = city.name;
    resultsBox.appendChild(card);
  });
}

async function loadGuests() {
  const guestSelect = document.getElementById('guest-select');

  // Reset the select to only placeholder option
  guestSelect.innerHTML = '<option value="" disabled selected>Number of guest</option>';

  try {
    const { data, error } = await db
      .from('guest')
      .select('name')
      .order('id', { ascending: true });

    if (error) {
      console.error(error);
      return;
    }

    if (!data || data.length === 0) {
      return;
    }

    // Clear existing options and add new ones
    guestSelect.innerHTML = '<option value="" disabled selected>Number of guest</option>';

    data.forEach((row) => {
      const option = document.createElement('option');
      option.value = row.name;
      option.textContent = row.name;
      guestSelect.appendChild(option);
    });
  } catch (err) {
    console.error(err);
  }
}

exploreBtn.addEventListener('click', async () => {
  await loadGuests();
  const country = locationSelect.value;

  if (!country) {
    showMessage('Please select a location first.');
    return;
  }

  showMessage('Loading...');

  const { data, error } = await db
    .from('cities')
    .select('id, name, countries!inner(slug)')
    .eq('countries.slug', country)
    .order('id', { ascending: true });

  if (error) {
    console.error(error);
    showMessage('Failed to load cities. Please try again.');
    return;
  }

  if (!data || data.length === 0) {
    showMessage('No cities found.');
    return;
  }

  showCities(data);
});
