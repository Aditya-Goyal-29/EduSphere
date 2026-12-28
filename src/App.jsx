import React, { useMemo, useState } from 'react';
import {
  Activity, ArrowRight, ArrowUpRight, Award, BookOpen, BrainCircuit,
  BriefcaseBusiness, Check, ChevronDown, CircleHelp, Clock3, Code2,
  Compass, Download, Flame, Globe2, GraduationCap, LayoutDashboard,
  Lightbulb, Menu, MessageCircle, Play, Search, Settings, ShieldCheck,
  Sparkles, Target, Trophy, Users, Wifi, X, Zap
} from 'lucide-react';

const courses = [
  {id:1, category:'Technology', level:'Beginner', title:'Python for Real-World Problem Solving', desc:'Learn core Python by building tools you can actually use.', lessons:24, duration:'6 weeks', progress:62, color:'blue', icon:Code2, tag:'Most popular'},
  {id:2, category:'Technology', level:'Beginner', title:'AI Foundations: From Ideas to Impact', desc:'Understand AI concepts and build your first intelligent solution.', lessons:18, duration:'4 weeks', progress:0, color:'violet', icon:BrainCircuit, tag:'New path'},
  {id:3, category:'Career skills', level:'All levels', title:'Communication for the Modern Workplace', desc:'Practice clear writing, presentations, and confident collaboration.', lessons:16, duration:'3 weeks', progress:0, color:'amber', icon:MessageCircle, tag:'Career ready'},
  {id:4, category:'Technology', level:'Intermediate', title:'Web Development: Build and Launch', desc:'Turn an idea into a responsive website and publish it online.', lessons:30, duration:'8 weeks', progress:0, color:'teal', icon:Globe2, tag:'Project based'},
];

const challenges = [
  {title:'Build a personal expense tracker', skill:'Python · Logic · Data handling', time:'2–3 hours', difficulty:'Beginner', reward:'120 XP', icon:'₹', color:'mint'},
  {title:'Spot misleading information online', skill:'Digital literacy · Critical thinking', time:'30 minutes', difficulty:'All levels', reward:'60 XP', icon:'◎', color:'peach'},
  {title:'Design a simple study planner', skill:'Problem solving · Product thinking', time:'1–2 hours', difficulty:'Beginner', reward:'90 XP', icon:'✳', color:'lavender'},
];

function App() {
  const [active, setActive] = useState('Overview');
  const [query, setQuery] = useState('');
  const [showAssessment, setShowAssessment] = useState(false);
  const [showChallenge, setShowChallenge] = useState(null);
  const [showAllCourses, setShowAllCourses] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [language, setLanguage] = useState('EN');
  const [toast, setToast] = useState('');
  const [answers, setAnswers] = useState({goal:'Build practical skills', level:'Beginner', time:'3–5 hours'});
  const [joined, setJoined] = useState([]);

  const filteredCourses = useMemo(() => courses.filter(c =>
    (c.title + c.desc + c.category).toLowerCase().includes(query.toLowerCase())
  ), [query]);

  const notify = (message) => {
    setToast(message);
    window.setTimeout(() => setToast(''), 2600);
  };

  const navItems = [
    {name:'Overview', icon:LayoutDashboard},
    {name:'Explore learning', icon:Compass},
    {name:'Skill assessment', icon:Target},
    {name:'Real-world challenges', icon:Zap},
    {name:'My progress', icon:Activity},
  ];

  const chooseNav = (name) => {
    setActive(name);
    setMobileNav(false);
    if (name === 'Skill assessment') setShowAssessment(true);
    if (name === 'Explore learning') setShowAllCourses(true);
    if (name === 'Real-world challenges') document.getElementById('challenges')?.scrollIntoView({behavior:'smooth'});
    if (name === 'My progress') document.getElementById('progress')?.scrollIntoView({behavior:'smooth'});
  };

  const joinCourse = (id) => {
    setJoined(prev => prev.includes(id) ? prev : [...prev, id]);
    notify('Learning path added to your dashboard.');
  };

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNav ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><GraduationCap size={22}/></div>
          <div><strong>EduSphere</strong><span>LEARN · APPLY · GROW</span></div>
          <button className="mobile-close icon-button" onClick={()=>setMobileNav(false)} aria-label="Close menu"><X/></button>
        </div>
        <div className="workspace-label">LEARNING SPACE</div>
        <nav>
          {navItems.map(({name,icon:Icon}) => (
            <button key={name} className={`nav-item ${active===name?'active':''}`} onClick={()=>chooseNav(name)}>
              <Icon size={18}/><span>{name}</span>{name==='Skill assessment' && <span className="nav-dot"/>}
            </button>
          ))}
        </nav>
        <div className="sidebar-divider"/>
        <div className="workspace-label">YOUR ACCOUNT</div>
        <button className="nav-item" onClick={()=>notify('Your profile settings are coming in the next build.')}><Users size={18}/><span>Community</span></button>
        <button className="nav-item" onClick={()=>notify('Settings will be available after account setup.')}><Settings size={18}/><span>Settings</span></button>
        <div className="sidebar-spacer"/>
        <div className="offline-card">
          <div className="offline-icon"><Wifi size={17}/></div>
          <strong>Learning that travels</strong>
          <p>Offline notes are on our roadmap. Learn even when your connection isn't perfect.</p>
          <span className="roadmap-label"><span/> COMING SOON</span>
        </div>
        <div className="profile-mini">
          <div className="avatar">AG</div>
          <div><strong>Guest learner</strong><span>Personal learning space</span></div>
          <ChevronDown size={16} className="muted-icon"/>
        </div>
      </aside>

      {mobileNav && <button className="scrim" onClick={()=>setMobileNav(false)} aria-label="Close navigation"/>}

      <main className="main-area">
        <header className="topbar">
          <button className="mobile-menu icon-button" onClick={()=>setMobileNav(true)} aria-label="Open menu"><Menu/></button>
          <div className="breadcrumb">Learning space <span>/</span> <strong>{active}</strong></div>
          <div className="top-actions">
            <label className="search-box"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search skills, courses..." /><kbd>⌘ K</kbd></label>
            <button className="language-button" onClick={()=>setLanguage(language==='EN'?'HI':'EN')}><Globe2 size={16}/>{language}<ChevronDown size={14}/></button>
            <button className="avatar top-avatar" onClick={()=>notify('Profile setup will be available when accounts are connected.')}>AG</button>
          </div>
        </header>

        <div className="content">
          <section className="welcome-row">
            <div>
              <div className="eyebrow"><span className="eyebrow-line"/> YOUR NEXT CHAPTER STARTS HERE</div>
              <h1>Make learning <em>mean something.</em></h1>
              <p className="welcome-copy">Build knowledge, solve meaningful problems, and turn what you learn into skills the world can see.</p>
            </div>
            <button className="assessment-cta" onClick={()=>setShowAssessment(true)}><Sparkles size={17}/> Find my learning path <ArrowRight size={16}/></button>
          </section>

          <section className="hero-card">
            <div className="hero-copy">
              <div className="hero-pill"><span/> YOUR PERSONAL LEARNING COMPASS</div>
              <h2>Don't just finish a course.<br/><span>Become capable.</span></h2>
              <p>Start with what you know. Discover what you're missing. Follow a path that ends with something you can actually build.</p>
              <div className="hero-buttons">
                <button className="button-light" onClick={()=>setShowAssessment(true)}>Create my learning path <ArrowRight size={16}/></button>
                <button className="button-ghost" onClick={()=>document.getElementById('how-it-works')?.scrollIntoView({behavior:'smooth'})}><Play size={15}/> See how it works</button>
              </div>
              <div className="hero-proof"><div className="proof-avatars"><span>R</span><span>M</span><span>S</span></div><span>Designed for curious minds at every stage.</span></div>
            </div>
            <div className="hero-visual" aria-label="Illustration of a learning path">
              <div className="orbit orbit-one"/><div className="orbit orbit-two"/>
              <div className="visual-center"><BrainCircuit size={43}/><span>YOUR<br/>POTENTIAL</span></div>
              <div className="float-node node-one"><BookOpen size={18}/><span>Learn</span></div>
              <div className="float-node node-two"><Lightbulb size={18}/><span>Practice</span></div>
              <div className="float-node node-three"><Trophy size={18}/><span>Grow</span></div>
              <div className="visual-caption">A path built around you</div>
            </div>
            <div className="hero-decoration">E</div>
          </section>

          <section className="metric-grid" id="progress">
            <Metric icon={Target} label="Learning focus" value="Find yours" note="Start with a skill check" color="blue"/>
            <Metric icon={BookOpen} label="Learning paths" value="04" note="Curated starter paths" color="violet"/>
            <Metric icon={Flame} label="Your momentum" value="0 days" note="Your journey starts today" color="orange"/>
            <Metric icon={Award} label="Skills demonstrated" value="0" note="Build your first project" color="green"/>
          </section>

          <section className="section-block" id="how-it-works">
            <div className="section-heading">
              <div><div className="eyebrow">A BETTER WAY TO LEARN</div><h2>Learning that moves you forward</h2><p>Four intentional steps. One outcome: real capability.</p></div>
              <button className="text-link" onClick={()=>setShowAssessment(true)}>Personalize my journey <ArrowUpRight size={16}/></button>
            </div>
            <div className="steps-grid">
              <Step number="01" icon={Target} title="Discover" text="Understand your current level, goals, and the skills you want to build." color="blue"/>
              <Step number="02" icon={BookOpen} title="Learn" text="Follow a clear, bite-sized path with explanations that meet you where you are." color="violet"/>
              <Step number="03" icon={HammerIcon} title="Apply" text="Solve practical challenges inspired by problems outside the classroom." color="orange"/>
              <Step number="04" icon={ShieldCheck} title="Show what you know" text="Collect project evidence and demonstrate skills, not just course completion." color="green"/>
            </div>
          </section>

          <section className="section-block courses-section">
            <div className="section-heading">
              <div><div className="eyebrow">CURATED FOR YOUR GROWTH</div><h2>Paths worth exploring</h2><p>Start small. Build something meaningful.</p></div>
              <button className="text-link" onClick={()=>setShowAllCourses(!showAllCourses)}>{showAllCourses?'Show featured':'Explore all paths'} <ArrowUpRight size={16}/></button>
            </div>
            <div className="course-grid">
              {(showAllCourses?filteredCourses:filteredCourses.slice(0,3)).map(course=><CourseCard key={course.id} course={course} joined={joined.includes(course.id)} onJoin={()=>joinCourse(course.id)}/>)}
              {filteredCourses.length===0 && <div className="empty-state">No paths match “{query}”. Try another search.</div>}
            </div>
          </section>

          <section className="section-block challenge-section" id="challenges">
            <div className="section-heading">
              <div><div className="eyebrow">KNOWLEDGE IN ACTION</div><h2>Small challenges. Real-world thinking.</h2><p>Practice is where understanding becomes ability.</p></div>
              <span className="challenge-note"><Zap size={15}/> NEW CHALLENGES EVERY WEEK</span>
            </div>
            <div className="challenge-grid">
              {challenges.map((c,i)=><button className="challenge-card" key={c.title} onClick={()=>setShowChallenge(c)}>
                <div className={`challenge-art ${c.color}`}><span>{c.icon}</span><small>FIELD TASK 0{i+1}</small></div>
                <div className="challenge-info"><div className="challenge-meta"><span>{c.difficulty}</span><span><Clock3 size={13}/>{c.time}</span></div><h3>{c.title}</h3><p>{c.skill}</p><div className="challenge-bottom"><span><Trophy size={14}/>{c.reward}</span><span className="round-arrow"><ArrowUpRight size={16}/></span></div></div>
              </button>)}
            </div>
          </section>

          <section className="bottom-banner">
            <div className="banner-icon"><BrainCircuit size={24}/></div>
            <div><strong>Your learning journey should fit your life.</strong><p>Tell us your goal, your current level, and the time you have. We'll help you find a practical starting point.</p></div>
            <button onClick={()=>setShowAssessment(true)}>Build my path <ArrowRight size={16}/></button>
          </section>

          <footer><div className="footer-brand"><GraduationCap size={18}/> EduSphere</div><span>Learn with purpose. Grow with proof.</span><span>© 2025 EduSphere · Built for curious minds</span></footer>
        </div>
      </main>

      {showAssessment && <Modal title="Build your learning path" subtitle="A few quick answers help us recommend a useful starting point." onClose={()=>setShowAssessment(false)}>
        <div className="assessment-form">
          <div className="form-group"><label>What do you want to achieve?</label><div className="choice-list">{['Build practical skills','Prepare for a career','Explore a new subject','Improve academic performance'].map(v=><button className={answers.goal===v?'choice selected':'choice'} key={v} onClick={()=>setAnswers({...answers,goal:v})}>{v}{answers.goal===v&&<Check size={16}/>}</button>)}</div></div>
          <div className="form-group"><label>Where are you starting from?</label><div className="choice-row">{['Beginner','Some experience','Confident'].map(v=><button className={answers.level===v?'choice selected':'choice'} key={v} onClick={()=>setAnswers({...answers,level:v})}>{v}</button>)}</div></div>
          <div className="form-group"><label>How much time can you give each week?</label><div className="choice-row">{['1–2 hours','3–5 hours','6+ hours'].map(v=><button className={answers.time===v?'choice selected':'choice'} key={v} onClick={()=>setAnswers({...answers,time:v})}>{v}</button>)}</div></div>
          <button className="modal-primary" onClick={()=>{setShowAssessment(false);setActive('Overview');notify(`Your starter plan is ready: ${answers.goal.toLowerCase()} · ${answers.level} · ${answers.time}/week. Full recommendations will be powered by your profile in the next build.`);}}>Create my starter plan <ArrowRight size={16}/></button>
          <p className="privacy-note"><ShieldCheck size={14}/> This demo keeps your answers in this page only. Account-based personalization comes later.</p>
        </div>
      </Modal>}

      {showChallenge && <Modal title={showChallenge.title} subtitle="A practical task to turn knowledge into action." onClose={()=>setShowChallenge(null)}>
        <div className="challenge-detail"><div className={`challenge-art large ${showChallenge.color}`}><span>{showChallenge.icon}</span><small>REAL-WORLD CHALLENGE</small></div><div className="detail-row"><span>Skills</span><strong>{showChallenge.skill}</strong></div><div className="detail-row"><span>Estimated time</span><strong>{showChallenge.time}</strong></div><div className="detail-row"><span>Level</span><strong>{showChallenge.difficulty}</strong></div><div className="detail-row"><span>Reward</span><strong>{showChallenge.reward}</strong></div><button className="modal-primary" onClick={()=>{setShowChallenge(null);notify('Challenge added to your practice list. Full challenge workspace is coming next.')}}>Take this challenge <ArrowRight size={16}/></button></div>
      </Modal>}
      {toast && <div className="toast"><Check size={17}/>{toast}</div>}
    </div>
  );
}

function Metric({icon:Icon,label,value,note,color}) {
  return <div className="metric-card"><div className={`metric-icon ${color}`}><Icon size={18}/></div><div className="metric-label">{label}</div><strong>{value}</strong><span>{note}</span></div>;
}
function Step({number,icon:Icon,title,text,color}) {
  return <div className="step-card"><div className="step-top"><span>{number}</span><div className={`step-icon ${color}`}><Icon size={20}/></div></div><h3>{title}</h3><p>{text}</p></div>;
}
function HammerIcon(props) { return <Zap {...props}/>; }
function CourseCard({course,joined,onJoin}) {
  const Icon=course.icon;
  return <article className="course-card"><div className={`course-art ${course.color}`}><div className="course-art-top"><span>{course.category}</span><span className="course-tag">{course.tag}</span></div><div className="course-symbol"><Icon size={33}/></div><div className="art-lines"><i/><i/><i/></div></div><div className="course-body"><div className="course-level"><span>{course.level}</span><span><BookOpen size={13}/>{course.lessons} lessons</span><span><Clock3 size={13}/>{course.duration}</span></div><h3>{course.title}</h3><p>{course.desc}</p>{course.progress>0&&<div className="progress-wrap"><div className="progress-label"><span>Your progress</span><strong>{course.progress}%</strong></div><div className="progress-track"><i style={{width:`${course.progress}%`}}/></div></div>}<button className={`course-button ${joined?'joined':''}`} onClick={onJoin}>{joined?<><Check size={15}/> Added to my paths</>:<>Explore learning path <ArrowRight size={15}/></>}</button></div></article>;
}
function Modal({title,subtitle,onClose,children}) {
  return <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)onClose()}}><div className="modal"><button className="modal-close icon-button" onClick={onClose}><X size={19}/></button><div className="modal-kicker"><Sparkles size={15}/> EDUSPHERE PERSONALIZATION</div><h2>{title}</h2><p className="modal-subtitle">{subtitle}</p>{children}</div></div>;
}

export default App;