import { useNavigate } from 'react-router-dom';

export default function Home() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-sky-50 via-white to-sky-100">
      {/* Header */}
      <header className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-4 flex justify-between items-center shadow-md">
        <h1 className="text-2xl font-extrabold tracking-tight">Physio‑Connect</h1>
        <div>
          <button
            onClick={() => navigate('/login')}
            className="px-4 py-2 bg-white text-blue-700 hover:bg-blue-100 font-semibold rounded mr-3 transition cursor-pointer"
          >
            Login
          </button>
          <button
            onClick={() => navigate('/register')}
            className="px-4 py-2 bg-white text-purple-700 hover:bg-purple-100 font-semibold rounded transition cursor-pointer"
          >
            Register
          </button>
        </div>
      </header>

      {/* Hero Section */}
<section
    className="flex-grow flex items-center justify-center px-6 py-20 text-center bg-cover bg-center bg-no-repeat"
    style={{ backgroundImage: "C:\Users\vishw\Downloads\myproject\myproject\frontend\src\public\assets\physio-connect.jpg" }}
>
    <div className="max-w-2xl bg-white bg-opacity-80 p-6 rounded-lg shadow-lg">
    <h2 className="text-5xl font-extrabold text-gray-800 leading-tight mb-6">
      Your Health, Our Mission
    </h2>
    <p className="text-lg text-gray-600 mb-8">
      Physio‑Connect helps patients book certified physiotherapists for home care, combining convenience with trust. Whether you're recovering or managing chronic pain, our experts are just a click away.
    </p>
    <button
      onClick={() => navigate('/register')}
      className="px-8 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white font-semibold rounded-lg shadow-lg hover:opacity-90 transition cursor-pointer"
    >
      Get Started
    </button>
  </div>
</section>



      {/* Footer */}
      <footer className="bg-gradient-to-r from-purple-700 to-blue-700 text-white text-center py-6 mt-auto">
        <p>📞 88888 11111 | ✉️ abcd@gmail.com</p>
        <p className="mt-2 text-sm opacity-90">&copy; 2025 Physio‑Connect – All rights reserved</p>
      </footer>
    </div>
  );
}
