import HomeBox from "./Homebox";

const HomeHeader = () => {
  return (
    <div className="p-8 h-[500px]">
      <header>
        <h2 className="font-bold text-white text-lg sm:text-xl md:text-2xl lg:text-4xl cristik quotefont">
          <p className="opacity-25 text-lg sm:text-xl md:text-2xl italic">
            Hey there I am
          </p>

          <p className="mt-2 text-2xl sm:text-3xl md:text-4xl cristik">
            Sahil :)
          </p>
        </h2>
      </header>
     
    </div>
  );
};

export default HomeHeader;

// const HomeHeader = () => {
//   return (
//     <HomeBox
//       className="relative sm:p-8 lg:p-[30px] pb-0 h-[600px] overflow-hidden"
//       style={{ gridAutoFlow: "dense", position: "relative" }}
//       hover={false}
//     >
//       <header>
//         <h2 className="font-bold text-white text-lg sm:text-xl md:text-2xl lg:text-4xl cristik quotefont">
//           <p className="opacity-25 text-lg sm:text-xl md:text-2xl italic">
//             Hey there I am
//           </p>
//           <p className="mt-2 text-2xl sm:text-3xl md:text-4xl cristik">
//             Sahil :)
//           </p>
//         </h2>
//       </header>

//       <section className="mb-0 pb-0 about-text">
//         <p className="flex items-center gap-1 sm:gap-2 text-xl sm:text-2xl md:text-3xl">
//           <span className="font-semibold text-red-400 quotefont">
//             I Design ,
//           </span>
//           <span className="text-yellow-400 cristik">Code & </span>
//           <span className="text-green-400 grotesk">Create</span>
//         </p>
//         <p className="top-[-10px] md:top-[-20px] relative opacity-45 mt-1 sm:mt-2 font-medium text-lg sm:text-xl md:text-2xl">
//           Robust , scalable & modern software systems
//         </p>
//       </section>

//       <img
//         style={{
//           mixBlendMode: "hard-light",
//           maskImage: "linear-gradient(to right , transparent, black)",
//         }}
//         src="https://techcrunch.com/wp-content/uploads/2015/04/codecode.jpg?resize=1200,800"
//         alt="Code"
//         className="hidden lg:block top-0 right-0 z-[30] absolute opacity-60 grayscale h-[130%]"
//       />
//     </HomeBox>
//   );
// };

// export default HomeHeader;
