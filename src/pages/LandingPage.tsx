import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import LoginModal from '../components/auth/LoginModal';
import { BarChartIcon, BoxIcon, CheckCircleIcon, ChevronRightIcon, ClipboardListIcon, ClockIcon, GlobeIcon, LineChartIcon, LockIcon, PackageIcon, ShieldCheckIcon, TruckIcon, UsersIcon } from 'lucide-react';
const LandingPage: React.FC = () => {
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [currentTestimonial, setCurrentTestimonial] = useState(0);
  const [statsVisible, setStatsVisible] = useState(false);
  const navigate = useNavigate();
  // Detect scroll for animation
  useEffect(() => {
    const handleScroll = () => {
      const statsSection = document.getElementById('stats-section');
      if (statsSection) {
        const rect = statsSection.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.75) {
          setStatsVisible(true);
        }
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);
  // Auto-cycle testimonials
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTestimonial(prev => (prev + 1) % testimonials.length);
    }, 8000);
    return () => clearInterval(interval);
  }, []);
  // Demo login handler
  const handleDemoLogin = () => {
    // Navigate to the demo page instead
    navigate('/demo');
  };
  const features = [{
    icon: <BoxIcon className="h-7 w-7" />,
    title: 'Quản Lý Kho Thông Minh',
    description: 'Theo dõi và quản lý hàng hóa theo thời gian thực, tối ưu hóa không gian lưu trữ và vận chuyển với giao diện trực quan.'
  }, {
    icon: <PackageIcon className="h-7 w-7" />,
    title: 'Sản Xuất Phân Bón',
    description: 'Quản lý toàn diện quy trình sản xuất phân bón từ nguyên liệu thô đến thành phẩm với độ chính xác cao và khả năng truy xuất nguồn gốc.'
  }, {
    icon: <BarChartIcon className="h-7 w-7" />,
    title: 'Báo Cáo & Phân Tích',
    description: 'Hệ thống báo cáo chi tiết về tình hình sản xuất, tồn kho và hiệu suất hoạt động với biểu đồ trực quan và dữ liệu thời gian thực.'
  }, {
    icon: <UsersIcon className="h-7 w-7" />,
    title: 'Quản Lý Nhân Viên',
    description: 'Hệ thống phân quyền linh hoạt, quản lý nhân viên và theo dõi hiệu suất làm việc với các công cụ phân tích năng suất.'
  }, {
    icon: <TruckIcon className="h-7 w-7" />,
    title: 'Vận Chuyển Tối Ưu',
    description: 'Quản lý tuyến đường vận chuyển, tối ưu hóa chi phí và thời gian giao hàng với công nghệ định vị và lập kế hoạch thông minh.'
  }, {
    icon: <LockIcon className="h-7 w-7" />,
    title: 'Bảo Mật Đa Lớp',
    description: 'Hệ thống bảo mật tiên tiến đảm bảo an toàn dữ liệu và thông tin kinh doanh với mã hóa và kiểm soát truy cập chi tiết.'
  }];
  const stats = [{
    value: '3+',
    label: 'Kho Hàng',
    description: 'Quản lý đồng bộ'
  }, {
    value: '500+',
    label: 'Vị Trí Lưu Trữ',
    description: 'Theo dõi thời gian thực'
  }, {
    value: '24/7',
    label: 'Giám Sát',
    description: 'Không gián đoạn'
  }, {
    value: '99.9%',
    label: 'Độ Chính Xác',
    description: 'Trong quản lý kho'
  }];
  const testimonials = [{
    quote: 'Hệ thống quản lý kho của WMS System đã giúp chúng tôi tăng hiệu quả vận hành lên 35% và giảm thời gian tìm kiếm hàng hóa xuống còn 1/3 so với trước đây.',
    author: 'Nguyễn Văn A',
    position: 'Giám đốc vận hành, Công ty Phân bón Miền Nam',
    image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxzZWFyY2h8Mnx8YnVzaW5lc3MlMjBtYW58ZW58MHx8MHx8&auto=format&fit=crop&w=100&q=60'
  }, {
    quote: 'Sau khi triển khai WMS System, chúng tôi đã giảm 25% chi phí vận hành kho và tăng 40% độ chính xác trong kiểm kê. Đây là giải pháp tối ưu cho ngành sản xuất phân bón.',
    author: 'Trần Thị B',
    position: 'Quản lý chuỗi cung ứng, Tập đoàn Hóa chất Việt Nam',
    image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxzZWFyY2h8M3x8YnVzaW5lc3MlMjB3b21hbnxlbnwwfHwwfHw%3D&auto=format&fit=crop&w=100&q=60'
  }, {
    quote: 'WMS System không chỉ là một phần mềm quản lý kho mà còn là đối tác chiến lược giúp chúng tôi tối ưu hóa toàn bộ quy trình sản xuất và phân phối phân bón.',
    author: 'Lê Văn C',
    position: 'CEO, Công ty Phân bón Hải Dương',
    image: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxzZWFyY2h8OHx8YnVzaW5lc3MlMjBtYW58ZW58MHx8MHx8&auto=format&fit=crop&w=100&q=60'
  }];
  const warehouseStatusData = [{
    code: 'A05',
    capacity: 47,
    status: 'medium',
    product: 'NPK'
  }, {
    code: 'A06',
    capacity: 42,
    status: 'medium',
    product: 'Ure'
  }, {
    code: 'B05',
    capacity: 83,
    status: 'high',
    product: 'DAP'
  }, {
    code: 'B06',
    capacity: 75,
    status: 'high',
    product: 'Kali'
  }];
  return <div className="min-h-screen bg-white font-sans">
      {/* Header with gradient background */}
      <header className="bg-gradient-to-r from-indigo-700 to-indigo-900 text-white py-4 sticky top-0 z-50 shadow-md">
        <div className="container mx-auto px-4 flex justify-between items-center">
          <div className="flex items-center">
            <div className="bg-white text-indigo-700 h-10 w-10 rounded-lg flex items-center justify-center mr-3 shadow-md">
              <BoxIcon className="h-6 w-6" />
            </div>
            <h2 className="text-xl font-bold">HDDT WMS</h2>
          </div>
          <div className="hidden md:flex items-center space-x-8">
            <a href="#features" className="hover:text-indigo-200 transition-colors">
              Tính năng
            </a>
            <a href="#dashboard" className="hover:text-indigo-200 transition-colors">
              Giao diện
            </a>
            <a href="#testimonials" className="hover:text-indigo-200 transition-colors">
              Khách hàng
            </a>
            <a href="#contact" className="hover:text-indigo-200 transition-colors">
              Liên hệ
            </a>
          </div>
          <div className="flex items-center space-x-3">
            <button onClick={handleDemoLogin} className="hidden md:block px-4 py-2 bg-indigo-500 hover:bg-indigo-600 rounded-lg transition-colors">
              Dùng thử
            </button>
            <button onClick={() => setShowLoginModal(true)} className="bg-white text-indigo-700 px-4 py-2 rounded-lg font-medium hover:bg-indigo-100 transition-colors shadow-sm">
              Đăng Nhập
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section with Animated Elements */}
      <section className="relative py-20 px-4 bg-gradient-to-b from-indigo-50 to-white overflow-hidden">
        <div className="container mx-auto text-center max-w-5xl relative z-10">
          <div className="animate-fade-in-up">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-800 mb-6 leading-tight">
              Hệ Thống Quản Lý Kho - Sản Xuất Phân Bón Thông Minh
            </h1>
            <p className="text-xl text-gray-600 mb-10 max-w-3xl mx-auto">
              Giải pháp quản lý kho hàng toàn diện cho ngành sản xuất phân bón,
              tích hợp công nghệ hiện đại để tối ưu hóa quy trình sản xuất và
              phân phối.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4 mb-12">
              <button onClick={() => setShowLoginModal(true)} className="bg-indigo-600 text-white text-xl px-8 py-4 rounded-lg font-medium hover:bg-indigo-700 transition-colors shadow-lg flex items-center justify-center">
                <LockIcon className="h-5 w-5 mr-2" />
                Đăng Nhập Hệ Thống
              </button>
              <button onClick={handleDemoLogin} className="bg-white text-indigo-700 border-2 border-indigo-600 text-xl px-8 py-4 rounded-lg font-medium hover:bg-indigo-50 transition-colors shadow-lg flex items-center justify-center">
                <PlayIcon className="h-5 w-5 mr-2" />
                Dùng Thử Demo
              </button>
            </div>
          </div>

          {/* Live Warehouse Preview */}
          <div className="bg-white rounded-xl shadow-xl p-6 mb-8 animate-fade-in-up animation-delay-300">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-800 flex items-center">
                <ClockIcon className="h-5 w-5 mr-2 text-indigo-600" />
                Trạng thái kho thời gian thực
              </h3>
              <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full flex items-center">
                <span className="h-2 w-2 bg-green-500 rounded-full mr-1 animate-pulse"></span>
                Trực tuyến
              </span>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {warehouseStatusData.map((cell, index) => <div key={index} className={`${getCellColor(cell.capacity)} rounded-lg border-2 ${getCellBorderColor(cell.capacity)} p-3 transition-all hover:shadow-md`}>
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-gray-700">{cell.code}</span>
                    {cell.capacity > 80 && <span className="bg-red-500 text-white text-xs px-1.5 py-0.5 rounded">
                        !
                      </span>}
                  </div>
                  <div className="mt-2">
                    <div className="text-xs font-medium truncate">
                      {cell.product}
                    </div>
                    <div className="mt-2">
                      <div className="flex items-center space-x-1">
                        <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div className={`h-full ${cell.capacity > 80 ? 'bg-red-500' : cell.capacity > 60 ? 'bg-orange-500' : cell.capacity > 40 ? 'bg-yellow-500' : 'bg-green-500'}`} style={{
                        width: `${cell.capacity}%`
                      }}></div>
                        </div>
                        <span className={`text-xs font-medium ${getCellTextColor(cell.capacity)}`}>
                          {cell.capacity}%
                        </span>
                      </div>
                    </div>
                  </div>
                </div>)}
            </div>
          </div>

          {/* Trusted by */}
          <div className="mt-16">
            <p className="text-sm uppercase tracking-wider text-gray-500 mb-6">
              Được tin dùng bởi
            </p>
            <div className="flex flex-wrap justify-center items-center gap-8 opacity-70">
              <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/4/44/Logo_of_PVFCCo.svg/200px-Logo_of_PVFCCo.svg.png" alt="PVFCCo" className="h-8 md:h-10" />
              <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/9/97/Logo_of_the_Vietnam_National_Chemical_Group.svg/200px-Logo_of_the_Vietnam_National_Chemical_Group.svg.png" alt="Vinachem" className="h-8 md:h-10" />
              <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/2/21/Petrovietnam.svg/200px-Petrovietnam.svg.png" alt="PetroVietnam" className="h-8 md:h-10" />
              <img src="https://upload.wikimedia.org/wikipedia/vi/thumb/e/e6/TKV_logo.svg/200px-TKV_logo.svg.png" alt="TKV" className="h-8 md:h-10" />
            </div>
          </div>
        </div>

        {/* Decorative elements */}
        <div className="absolute top-20 right-0 w-64 h-64 bg-indigo-300 rounded-full opacity-20 -z-10 blur-3xl"></div>
        <div className="absolute bottom-10 left-10 w-80 h-80 bg-blue-300 rounded-full opacity-20 -z-10 blur-3xl"></div>
      </section>

      {/* Stats Section with Animation */}
      <section id="stats-section" className="py-16 px-4 bg-indigo-700 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-indigo-800 opacity-50 pattern-grid"></div>
        <div className="container mx-auto relative z-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => <div key={index} className={`text-center transform transition-all duration-700 ${statsVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`} style={{
            transitionDelay: `${index * 150}ms`
          }}>
                <div className="text-4xl md:text-5xl font-bold mb-2">
                  {stat.value}
                </div>
                <div className="text-xl font-medium mb-1">{stat.label}</div>
                <div className="text-sm text-indigo-200">
                  {stat.description}
                </div>
              </div>)}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4 bg-white">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-800 mb-4">
              Tính Năng Nổi Bật
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Hệ thống quản lý kho WMS System cung cấp các công cụ tiên tiến
              giúp doanh nghiệp tối ưu hóa vận hành và nâng cao hiệu suất.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => <div key={index} className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-shadow border border-gray-100 group">
                <div className="bg-indigo-100 text-indigo-600 p-3 rounded-lg inline-block mb-4 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-3">
                  {feature.title}
                </h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>)}
          </div>
        </div>
      </section>

      {/* Dashboard Preview Section */}
      <section id="dashboard" className="py-20 px-4 bg-gray-50">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-800 mb-4">
              Giao Diện Trực Quan
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Trải nghiệm giao diện người dùng hiện đại và dễ sử dụng, được
              thiết kế để tối ưu hiệu quả làm việc.
            </p>
          </div>
          <div className="bg-white rounded-xl shadow-xl p-6 md:p-8 overflow-hidden">
            <img src="/image.png" alt="Dashboard Preview" className="rounded-lg border border-gray-200 shadow-md w-full" />
          </div>
          <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100">
              <div className="flex items-center mb-4">
                <LineChartIcon className="h-6 w-6 text-indigo-600 mr-3" />
                <h3 className="text-xl font-semibold">
                  Phân Tích Thời Gian Thực
                </h3>
              </div>
              <p className="text-gray-600">
                Theo dõi và phân tích dữ liệu kho hàng theo thời gian thực với
                các biểu đồ trực quan và báo cáo chi tiết.
              </p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100">
              <div className="flex items-center mb-4">
                <ClipboardListIcon className="h-6 w-6 text-indigo-600 mr-3" />
                <h3 className="text-xl font-semibold">Quản Lý Toàn Diện</h3>
              </div>
              <p className="text-gray-600">
                Quản lý tất cả các khía cạnh của kho hàng từ một giao diện duy
                nhất, bao gồm hàng tồn, nhân viên và quy trình.
              </p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100">
              <div className="flex items-center mb-4">
                <ShieldCheckIcon className="h-6 w-6 text-indigo-600 mr-3" />
                <h3 className="text-xl font-semibold">An Toàn & Bảo Mật</h3>
              </div>
              <p className="text-gray-600">
                Bảo vệ dữ liệu kinh doanh quan trọng với hệ thống bảo mật tiên
                tiến và kiểm soát truy cập chi tiết.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section id="testimonials" className="py-20 px-4 bg-indigo-700 text-white">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">Khách Hàng Nói Gì</h2>
            <p className="text-xl text-indigo-200 max-w-3xl mx-auto">
              Khám phá cách WMS System đã giúp các doanh nghiệp tối ưu hóa hoạt
              động kho hàng và sản xuất.
            </p>
          </div>
          <div className="relative max-w-4xl mx-auto">
            {testimonials.map((testimonial, index) => <div key={index} className={`bg-indigo-800 bg-opacity-50 backdrop-blur-sm rounded-xl p-8 transition-all duration-500 absolute w-full ${index === currentTestimonial ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-20 pointer-events-none'}`}>
                <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
                  <img src={testimonial.image} alt={testimonial.author} className="w-20 h-20 rounded-full object-cover border-4 border-indigo-500" />
                  <div>
                    <blockquote className="text-lg italic mb-4">
                      "{testimonial.quote}"
                    </blockquote>
                    <div className="font-semibold text-lg">
                      {testimonial.author}
                    </div>
                    <div className="text-indigo-300">
                      {testimonial.position}
                    </div>
                  </div>
                </div>
              </div>)}
            {/* Testimonial navigation dots */}
            <div className="flex justify-center mt-8 relative z-10">
              {testimonials.map((_, index) => <button key={index} onClick={() => setCurrentTestimonial(index)} className={`w-3 h-3 rounded-full mx-1 transition-all ${index === currentTestimonial ? 'bg-white scale-125' : 'bg-indigo-400 opacity-50'}`} aria-label={`Testimonial ${index + 1}`}></button>)}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-gradient-to-br from-indigo-50 to-white">
        <div className="container mx-auto max-w-4xl text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-6">
            Sẵn Sàng Tối Ưu Hóa Kho Hàng Của Bạn?
          </h2>
          <p className="text-xl text-gray-600 mb-10 max-w-3xl mx-auto">
            Hãy bắt đầu ngay hôm nay với hệ thống quản lý kho WMS System và trải
            nghiệm sự khác biệt trong vận hành kho hàng.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <button onClick={() => setShowLoginModal(true)} className="bg-indigo-600 text-white px-8 py-4 rounded-lg font-medium hover:bg-indigo-700 transition-colors shadow-lg flex items-center justify-center">
              <LockIcon className="h-5 w-5 mr-2" />
              Đăng Nhập Hệ Thống
            </button>
            <a href="/demo" className="bg-white text-indigo-700 border-2 border-indigo-600 px-8 py-4 rounded-lg font-medium hover:bg-indigo-50 transition-colors shadow-lg flex items-center justify-center">
              <PlayIcon className="h-5 w-5 mr-2" />
              Dùng Thử Demo
            </a>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-20 px-4 bg-white">
        <div className="container mx-auto max-w-6xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div>
              <h2 className="text-3xl font-bold text-gray-800 mb-6">Liên Hệ</h2>
              <p className="text-lg text-gray-600 mb-8">
                Hãy liên hệ với chúng tôi để được tư vấn về giải pháp quản lý
                kho phù hợp với doanh nghiệp của bạn.
              </p>
              <div className="space-y-6">
                <div className="flex items-start">
                  <div className="bg-indigo-100 p-3 rounded-lg mr-4">
                    <MapPinIcon className="h-6 w-6 text-indigo-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800">Địa chỉ</h3>
                    <p className="text-gray-600">
                      A9 - Công ty Cổ Phần Hải Dương Dầu Tiếng, Khu công nghiệp
                      Dầu Tiếng, Bình Dương
                    </p>
                  </div>
                </div>
                <div className="flex items-start">
                  <div className="bg-indigo-100 p-3 rounded-lg mr-4">
                    <PhoneIcon className="h-6 w-6 text-indigo-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800">Điện thoại</h3>
                    <p className="text-gray-600">+84 28 1234 5678</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <div className="bg-indigo-100 p-3 rounded-lg mr-4">
                    <MailIcon className="h-6 w-6 text-indigo-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800">Email</h3>
                    <p className="text-gray-600">info@wmssystem.vn</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <div className="bg-indigo-100 p-3 rounded-lg mr-4">
                    <GlobeIcon className="h-6 w-6 text-indigo-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800">Website</h3>
                    <p className="text-gray-600">www.wmssystem.vn</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-gray-50 p-8 rounded-xl shadow-md">
              <h3 className="text-2xl font-semibold text-gray-800 mb-6">
                Gửi Yêu Cầu
              </h3>
              <form className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                      Họ và tên
                    </label>
                    <input type="text" id="name" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" placeholder="Nhập họ và tên" />
                  </div>
                  <div>
                    <label htmlFor="company" className="block text-sm font-medium text-gray-700 mb-1">
                      Công ty
                    </label>
                    <input type="text" id="company" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" placeholder="Tên công ty" />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                      Email
                    </label>
                    <input type="email" id="email" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" placeholder="Email liên hệ" />
                  </div>
                  <div>
                    <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
                      Số điện thoại
                    </label>
                    <input type="tel" id="phone" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" placeholder="Số điện thoại" />
                  </div>
                </div>
                <div>
                  <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-1">
                    Nội dung yêu cầu
                  </label>
                  <textarea id="message" rows={4} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" placeholder="Mô tả nhu cầu của bạn"></textarea>
                </div>
                <button type="submit" className="w-full bg-indigo-600 text-white py-3 px-6 rounded-lg hover:bg-indigo-700 transition-colors font-medium flex items-center justify-center">
                  <SendIcon className="h-5 w-5 mr-2" />
                  Gửi Yêu Cầu
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 px-4">
        <div className="container mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center mb-4">
                <div className="bg-white text-indigo-700 h-10 w-10 rounded-lg flex items-center justify-center mr-3">
                  <BoxIcon className="h-6 w-6" />
                </div>
                <h2 className="text-xl font-bold">HDDT WMS</h2>
              </div>
              <p className="text-gray-400 mb-4">
                Hệ thống quản lý kho hàng thông minh cho ngành sản xuất phân bón
                và hóa chất.
              </p>
              <div className="flex space-x-4">
                <a href="#" className="text-gray-400 hover:text-white">
                  <FacebookIcon className="h-5 w-5" />
                </a>
                <a href="#" className="text-gray-400 hover:text-white">
                  <TwitterIcon className="h-5 w-5" />
                </a>
                <a href="#" className="text-gray-400 hover:text-white">
                  <LinkedinIcon className="h-5 w-5" />
                </a>
                <a href="#" className="text-gray-400 hover:text-white">
                  <YoutubeIcon className="h-5 w-5" />
                </a>
              </div>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">Sản phẩm</h3>
              <ul className="space-y-2">
                <li>
                  <a href="#" className="text-gray-400 hover:text-white">
                    Quản lý kho
                  </a>
                </li>
                <li>
                  <a href="#" className="text-gray-400 hover:text-white">
                    Quản lý sản xuất
                  </a>
                </li>
                <li>
                  <a href="#" className="text-gray-400 hover:text-white">
                    Quản lý nhân viên
                  </a>
                </li>
                <li>
                  <a href="#" className="text-gray-400 hover:text-white">
                    Báo cáo phân tích
                  </a>
                </li>
                <li>
                  <a href="#" className="text-gray-400 hover:text-white">
                    Ứng dụng di động
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">Hỗ trợ</h3>
              <ul className="space-y-2">
                <li>
                  <a href="#" className="text-gray-400 hover:text-white">
                    Trung tâm hỗ trợ
                  </a>
                </li>
                <li>
                  <a href="#" className="text-gray-400 hover:text-white">
                    Tài liệu API
                  </a>
                </li>
                <li>
                  <a href="#" className="text-gray-400 hover:text-white">
                    Hướng dẫn sử dụng
                  </a>
                </li>
                <li>
                  <a href="#" className="text-gray-400 hover:text-white">
                    Câu hỏi thường gặp
                  </a>
                </li>
                <li>
                  <a href="#" className="text-gray-400 hover:text-white">
                    Cộng đồng
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">Công ty</h3>
              <ul className="space-y-2">
                <li>
                  <a href="#" className="text-gray-400 hover:text-white">
                    Về chúng tôi
                  </a>
                </li>
                <li>
                  <a href="#" className="text-gray-400 hover:text-white">
                    Khách hàng
                  </a>
                </li>
                <li>
                  <a href="#" className="text-gray-400 hover:text-white">
                    Tuyển dụng
                  </a>
                </li>
                <li>
                  <a href="#" className="text-gray-400 hover:text-white">
                    Đối tác
                  </a>
                </li>
                <li>
                  <a href="#" className="text-gray-400 hover:text-white">
                    Blog
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 mt-8 text-center md:flex md:justify-between md:text-left">
            <p className="text-gray-400">
              © 2025 Công ty Cổ Phần Quốc Tế Hải Dương. Tất cả quyền được bảo
              lưu.
            </p>
            <div className="mt-4 md:mt-0">
              <a href="#" className="text-gray-400 hover:text-white mx-3 md:ml-6">
                Điều khoản sử dụng
              </a>
              <a href="#" className="text-gray-400 hover:text-white mx-3">
                Chính sách bảo mật
              </a>
            </div>
          </div>
        </div>
      </footer>

      {/* Login Modal */}
      {showLoginModal && <LoginModal onClose={() => setShowLoginModal(false)} />}
    </div>;
};
// Helper functions for cell styling
function getCellColor(capacity: number) {
  if (capacity === 0) return 'bg-gray-100';
  if (capacity < 40) return 'bg-green-100';
  if (capacity < 70) return 'bg-yellow-100';
  if (capacity < 90) return 'bg-orange-100';
  return 'bg-red-100';
}
function getCellBorderColor(capacity: number) {
  if (capacity === 0) return 'border-gray-200';
  if (capacity < 40) return 'border-green-300';
  if (capacity < 70) return 'border-yellow-300';
  if (capacity < 90) return 'border-orange-300';
  return 'border-red-300';
}
function getCellTextColor(capacity: number) {
  if (capacity === 0) return 'text-gray-500';
  if (capacity < 40) return 'text-green-800';
  if (capacity < 70) return 'text-yellow-800';
  if (capacity < 90) return 'text-orange-800';
  return 'text-red-800';
}
// Icon components
const PlayIcon = ({
  className
}: {
  className?: string;
}) => <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>;
const SendIcon = ({
  className
}: {
  className?: string;
}) => <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
  </svg>;
const MapPinIcon = ({
  className
}: {
  className?: string;
}) => <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>;
const MailIcon = ({
  className
}: {
  className?: string;
}) => <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
  </svg>;
const PhoneIcon = ({
  className
}: {
  className?: string;
}) => <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
  </svg>;
const FacebookIcon = ({
  className
}: {
  className?: string;
}) => <svg className={className} fill="currentColor" viewBox="0 0 24 24">
    <path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3V2z"></path>
  </svg>;
const TwitterIcon = ({
  className
}: {
  className?: string;
}) => <svg className={className} fill="currentColor" viewBox="0 0 24 24">
    <path d="M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z"></path>
  </svg>;
const LinkedinIcon = ({
  className
}: {
  className?: string;
}) => <svg className={className} fill="currentColor" viewBox="0 0 24 24">
    <path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6z"></path>
    <rect x="2" y="9" width="4" height="12"></rect>
    <circle cx="4" cy="4" r="2"></circle>
  </svg>;
const YoutubeIcon = ({
  className
}: {
  className?: string;
}) => <svg className={className} fill="currentColor" viewBox="0 0 24 24">
    <path d="M22.54 6.42a2.78 2.78 0 00-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 00-1.94 2A29 29 0 001 11.75a29 29 0 00.46 5.33A2.78 2.78 0 003.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 001.94-2 29 29 0 00.46-5.25 29 29 0 00-.46-5.33z"></path>
    <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"></polygon>
  </svg>;
export default LandingPage;