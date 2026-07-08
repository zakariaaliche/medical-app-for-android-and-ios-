import React from 'react'
import { assets } from '../assets/assets'
import API from '../utils/api';

const About = () => {
  return (
    <div>
      <div className='text-center text-2x1 pt-10 text-gray-500'>
        <p>ABOUT <span className='text-gray-700 font-medium'>US</span></p>
      </div>
      <div className='my-10 flex flex-col md:flex-row gap-12'>
        <img className='w-full md:max-w-[360px]' src={assets.about_image} alt="" />
        <div className='flex flex-col justify-center gap-6 md:w-2/4 text-sm text-gray-600'>
          <p> At Prescripto, we are dedicated to revolutionizing the way patients and healthcare professionals manage appointments. Our mission is to provide a seamless, user-friendly platform that simplifies scheduling, enhances communication, and reduces wait times. Whether you are a patient seeking convenient appointment booking or a healthcare provider looking for efficient scheduling solutions, we are here to make the process as smooth as possible</p>
          <p>Our platform was designed with the goal of improving the healthcare experience for both patients and providers. We understand that time is valuable, and our intuitive system allows patients to easily book, reschedule, and cancel appointments with just a few clicks. Healthcare providers can also manage their schedules effortlessly, ensuring they are able to see more patients while minimizing administrative workload. </p>
          <b className='text-gray-800'>Our vision </b>
          <p>We are committed to providing exceptional service and ensuring the security of your personal information. Our team of experts continuously works on improving our platform to offer the most innovative solutions in healthcare appointment management. With [Your Company Name], you can trust that your healthcare appointments are in safe hands.</p>
        </div>
      </div>
      <div className='text-xl my-4 '>
        <p>WHY <span className='text-gray-700 font-semibold' >CHOOSE US</span>  </p>
      </div >
      <div className='flex flex-col md:flex-row mb-20'>
        <div  className='border px-10 md:px-16 py-8 sm:py-16 flex flex-col gap-5 text-[15px] hover:bg-primary hover:text-white transition-all duration-300 text-gray-600 cursor-pointer'>
        <b>Efficiency:</b>
        <p>Strealined Appointement Scheduling that fits into your busy lifestyle.</p>
        </div>
        <div  className='border px-10 md:px-16 py-8 sm:py-16 flex flex-col gap-5 text-[15px] hover:bg-primary hover:text-white transition-all duration-300 text-gray-600 cursor-pointer'>
         <b>Convenience:</b>
         <p>Access to a network of trusted healthcare professionals in your area.</p>
        </div>
        <div className='border px-10 md:px-16 py-8 sm:py-16 flex flex-col gap-5 text-[15px] hover:bg-primary hover:text-white transition-all duration-300 text-gray-600 cursor-pointer'>
      <b> Personalisation:</b>
      <p> Tolored recommendation and reminders to help you stay on top of your health.</p>
        </div>
      </div>
    </div>
  )
}

export default About
