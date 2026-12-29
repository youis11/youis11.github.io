class CitiesSlider extends React.Component {
  constructor(props) {
    super(props);

    this.IMAGE_PARTS = 4;
    this.changeTO = null;
    this.AUTOCHANGE_TIME = 5500;

    this.state = {
      activeSlide: -1,
      prevSlide: -1,
      sliderReady: false,
      isPaused: false
    };

    this.handleKeyDown = this.handleKeyDown.bind(this);
    this.handleMouseEnter = this.handleMouseEnter.bind(this);
    this.handleMouseLeave = this.handleMouseLeave.bind(this);
  }

  componentDidMount() {
    window.addEventListener('keydown', this.handleKeyDown);
    setTimeout(() => {
      this.setState({ activeSlide: 0, sliderReady: true }, () => {
        this.scheduleAutochange();
      });
    }, 0);
  }

  componentWillUnmount() {
    window.clearTimeout(this.changeTO);
    window.removeEventListener('keydown', this.handleKeyDown);
  }

  handleKeyDown(e) {
    if (e.key === 'ArrowLeft') this.changeSlides(-1);
    if (e.key === 'ArrowRight') this.changeSlides(1);
  }

  handleMouseEnter() {
    this.setState({ isPaused: true });
    window.clearTimeout(this.changeTO);
  }

  handleMouseLeave() {
    this.setState({ isPaused: false }, () => {
      this.scheduleAutochange();
    });
  }

  scheduleAutochange() {
    window.clearTimeout(this.changeTO);
    if (this.state.isPaused) return;

    this.changeTO = window.setTimeout(() => {
      this.changeSlides(1, true);
    }, this.AUTOCHANGE_TIME);
  }

  changeSlides(change, fromAutochange = false) {
    window.clearTimeout(this.changeTO);
    const { length } = this.props.slides;
    if (!length) return;

    const prevSlide = this.state.activeSlide;
    let activeSlide = prevSlide + change;
    if (activeSlide < 0) activeSlide = length - 1;
    if (activeSlide >= length) activeSlide = 0;

    this.setState({ activeSlide, prevSlide }, () => {
      if (!this.state.isPaused || fromAutochange) {
        this.scheduleAutochange();
      }
    });
  }

  renderHeadingChars(title, slideIndex) {
    const formatted = title.replace(/_/g, ' ');
    return formatted.split('').map((char, i) =>
      React.createElement(
        'span',
        {
          key: `${slideIndex}-${i}`,
          className: char === ' ' ? 'slider__space' : undefined
        },
        char === ' ' ? '\u00A0' : char
      )
    );
  }

  render() {
    const { activeSlide, prevSlide, sliderReady } = this.state;
    const { slides } = this.props;

    return React.createElement(
      'div',
      {
        className: classNames('slider', { 's--ready': sliderReady }),
        onMouseEnter: this.handleMouseEnter,
        onMouseLeave: this.handleMouseLeave,
        role: 'region',
        'aria-roledescription': 'carousel',
        'aria-label': 'Featured projects'
      },
      React.createElement('p', { className: 'slider__top-heading' }, 'Featured projects'),
      React.createElement(
        'div',
        { className: 'slider__slides' },
        slides.map((slide, index) =>
          React.createElement(
            'div',
            {
              className: classNames('slider__slide', {
                's--active': activeSlide === index,
                's--prev': prevSlide === index
              }),
              key: `${slide.city}-${index}`
            },
            React.createElement(
              'div',
              { className: 'slider__slide-content' },
              React.createElement(
                'h3',
                { className: 'slider__slide-subheading' },
                slide.role || slide.country
              ),
              React.createElement(
                'h2',
                { className: 'slider__slide-heading' },
                this.renderHeadingChars(slide.city, index)
              ),
              slide.summary &&
                React.createElement('p', { className: 'slider__slide-summary' }, slide.summary),
              React.createElement(
                'a',
                { href: slide.link, className: 'slider__slide-readmore' },
                'Read case study'
              )
            ),
            React.createElement(
              'div',
              { className: 'slider__slide-parts', 'aria-hidden': 'true' },
              Array.from({ length: this.IMAGE_PARTS }).map((_, i) =>
                React.createElement(
                  'div',
                  { className: 'slider__slide-part', key: i },
                  React.createElement('div', {
                    className: 'slider__slide-part-inner',
                    style: { backgroundImage: `url(${slide.img})` }
                  })
                )
              )
            )
          )
        )
      ),
      React.createElement('button', {
        type: 'button',
        className: 'slider__control',
        'aria-label': 'Previous project',
        onClick: () => this.changeSlides(-1)
      }),
      React.createElement('button', {
        type: 'button',
        className: 'slider__control slider__control--right',
        'aria-label': 'Next project',
        onClick: () => this.changeSlides(1)
      }),
      React.createElement(
        'div',
        { className: 'slider__dots', role: 'tablist', 'aria-label': 'Slide pagination' },
        slides.map((slide, index) =>
          React.createElement('button', {
            type: 'button',
            key: `dot-${index}`,
            role: 'tab',
            'aria-selected': activeSlide === index,
            'aria-label': `Go to ${slide.city.replace(/_/g, ' ')}`,
            className: classNames('slider__dot', { 'is-active': activeSlide === index }),
            onClick: () => {
              if (index === activeSlide) return;
              window.clearTimeout(this.changeTO);
              this.setState({ prevSlide: activeSlide, activeSlide: index }, () => {
                this.scheduleAutochange();
              });
            }
          })
        )
      )
    );
  }
}

const slides = [
  {
    city: 'LiveOps_Roguelike',
    country: '40 TEAM Producer',
    role: 'Junior Producer · 40-Person Team',
    summary: 'Multiplayer roguelike coordination, live-ops milestones, and cross-discipline sprints.',
    img: 'images/projects/DungeonTour.jpg',
    link: 'projects/DungeonTour.html'
  },
  {
    city: 'Narrative_Open-World',
    country: '120 TEAM Producer',
    role: 'Junior Producer · 120-Person Team',
    summary: 'Semi-open-world pipeline alignment, risk mitigation, and QA handoffs.',
    img: 'images/projects/TAM.jpg',
    link: 'projects/TAM.html'
  },
  {
    city: 'Hack&Slash',
    country: '40 PPL Producer',
    role: 'Producer · 40-Person Team',
    summary: 'Combat iteration tracking, milestone reviews, and release readiness.',
    img: 'images/projects/theWitcher2.gif',
    link: 'projects/TheWitcher_ABardsTale.html'
  },
  {
    city: 'Tower_Attack',
    country: '40 PPL Manager',
    role: 'Project Manager · 40-Person Team',
    summary: 'Scrum backlog management, scope control, and build stability.',
    img: 'images/projects/Lunarpunk.gif',
    link: 'projects/Lunarpunk.html'
  },
  {
    city: '3D_Engine',
    country: 'C++ Programmer',
    role: 'C++ Programmer · Technical Foundation',
    summary: 'Custom rendering and engine architecture built from scratch.',
    img: 'images/projects/weepengine.gif',
    link: 'projects/WeepEngine.html'
  },
  {
    city: 'Curious...?',
    country: 'More Projects',
    role: 'Game Jams & Full Archive',
    summary: 'Explore additional Unity, Unreal, and production prototypes.',
    img: 'images/projects/Indiana.gif',
    link: 'projects.html'
  }
];

ReactDOM.render(
  React.createElement(CitiesSlider, { slides: slides }),
  document.querySelector('#app')
);