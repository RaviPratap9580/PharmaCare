import axios from 'axios';

async function test() {
  try {
    const res = await axios.post('http://localhost:5000/api/auth/register', {
      name: 'Test User 3',
      email: 'test3@example.com',
      password: 'password123'
    });
    console.log('Success:', res.data);

    const profileRes = await axios.get('http://localhost:5000/api/users/profile', {
      headers: {
        Authorization: `Bearer ${res.data.token}`
      }
    });
    console.log('Profile:', profileRes.data);
  } catch (error) {
    console.log('Error:', error.response?.data || error.message);
  }
}

test();
