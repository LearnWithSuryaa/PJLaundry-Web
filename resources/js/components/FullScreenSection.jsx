function FullScreenSection({ as: Element = 'section', id, className = '', children, ...props }) {
    return (
        <Element id={id} className={`screen-section ${className}`} {...props}>
            <div className="section-content relative z-10 w-full">{children}</div>
        </Element>
    );
}

export default FullScreenSection;
