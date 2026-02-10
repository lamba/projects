aio-readme.txt
to install
	aio app init name-of-folder-to-create
	select the "app builder poc" project
		that's the runtime project, as opposed to "psl aio playground", which the api project to use with postman etc
	skip templates
		installs a standalone app
		can install later and prevent the app from being tied down
		instructions say you can use a yeoman script to create your own template
	features
		select all
	actions
	events
		this isn't all option during installation, but it seems these are events from adobe solutions/products that the app can subscribe to
	workspace
		by default the app is initialized for workspace stage
		to switch workspace
			aio app use -w <workspace>
	attempt 2
		no templates
		all components (deploy runtime actions, publish aio events, deploy hosted static assets)
		type of actions - generic - have to choose one
		react - what's the point of using aio if at least the ui doesn't look like an adobe app?
		segmentation error 11
	attempt 3
		added api (aep) to app in dev console
		selected no template, actions only, aep actions, 
		didn't show localhost url to use
	attempt 4
		all components, generic actions, react
		segmentation fault 11
	attempt 5
		back to ~/Projects/aio/aio-poc
		at least the app launches
		aio app add actions
			basically asks you to select a template
			selected @adobe/generator-add-action-generic *
		resulted in a bunch of malloc errors
		time to switch to a plain python solution
	to run
	cd /app/root/folder
	aio app run
launch app at
	https://localhost:9080
to terminate
	ctrl-c
general notes
	aio
		is basically an asynchronous job runner
		analogous to an event queue like rabbitmq
		popular use case is to lockdown adobe commerce (4-8 m lines of code) from being customizable 
		and let app builder be where you customize, using ac as a headless system
		might be overkill if you're just trying to implement the ehi use case
			i.e. listen to a webhook, receive and process notifications, call aep api to ingest consent opt-in/out data into a profile enabled dataset
			also doesn't seem to be very well supported - see screenshot of segmentation fault on running the app
			seems to run fine if you run without any template/events - bare bones
			so, solution is to skip templates, events, etc and install a bare bones app
			then see what you can do with it
			worst case, use python etc to do it - how to create a ui with python? must be a way
			i.e. roll your own
